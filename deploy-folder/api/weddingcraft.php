<?php
@ini_set('upload_max_filesize', '64M');
@ini_set('post_max_size', '64M');
@ini_set('memory_limit', '256M');
@ini_set('max_execution_time', '300');

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS, DELETE');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/db.php';

$pdo = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? $_POST['action'] ?? null;
$base = getDataDir();

/**
 * Extrae cualquier imagen en formato Base64 a un archivo físico real en la carpeta /uploads/
 * y retorna la URL pública correspondiente. Esto reduce el JSON de ~15MB a <50KB.
 */
function extractBase64ImageToFile($base64String, $domain = null) {
    if (!is_string($base64String) || strpos($base64String, 'data:image/') !== 0) {
        return $base64String;
    }

    if (!preg_match('/^data:image\/([a-zA-Z0-9\+\-]+);base64,(.+)$/s', $base64String, $matches)) {
        return $base64String;
    }

    $rawMime = strtolower($matches[1]);
    $base64Data = $matches[2];
    $binaryData = base64_decode($base64Data);

    if ($binaryData === false || strlen($binaryData) < 10) {
        return $base64String;
    }

    $ext = 'jpg';
    if ($rawMime === 'png') $ext = 'png';
    elseif ($rawMime === 'webp') $ext = 'webp';
    elseif ($rawMime === 'gif') $ext = 'gif';
    elseif (strpos($rawMime, 'svg') !== false) $ext = 'svg';

    // Determinar dominio base
    if (!$domain) {
        $host = $_SERVER['HTTP_HOST'] ?? 'casanovia.pe';
        if ($host === 'localhost' || strpos($host, '127.0.0.1') !== false || strpos($host, '3000') !== false) {
            $domain = 'https://www.casanovia.pe';
        } else {
            $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
            $domain = $scheme . '://' . $host;
        }
    }

    // Resolver directorio /uploads/
    $candidates = [
        dirname(__DIR__) . '/uploads/',          // public_html/uploads/ cuando api/ está en public_html/api/
        dirname(dirname(__DIR__)) . '/uploads/', // public_html/uploads/ cuando api/ está en public_html/cpanel-backend/api/
        __DIR__ . '/../uploads/',
    ];
    $uploadDir = null;
    foreach ($candidates as $cand) {
        if (!is_dir($cand)) @mkdir($cand, 0755, true);
        if (is_dir($cand) && is_writable($cand)) {
            $uploadDir = $cand;
            break;
        }
    }
    if (!$uploadDir) {
        $uploadDir = dirname(__DIR__) . '/uploads/';
        if (!is_dir($uploadDir)) @mkdir($uploadDir, 0755, true);
    }

    $filename = 'wc_img_' . uniqid() . '_' . substr(md5($binaryData), 0, 8) . '.' . $ext;
    $targetPath = rtrim($uploadDir, '/') . '/' . $filename;

    if (@file_put_contents($targetPath, $binaryData) !== false) {
        @chmod($targetPath, 0644);
        return rtrim($domain, '/') . '/uploads/' . $filename;
    }

    return $base64String;
}

/**
 * Normaliza cualquier ruta de imagen a una URL absoluta completa en casanovia.pe
 */
function makeAbsoluteImageUrl($url, $domain = null) {
    if (empty($url) || !is_string($url)) return '';
    $trimmed = trim($url);
    if (empty($trimmed)) return '';

    // Si es Base64, extraerlo a archivo físico
    if (strpos($trimmed, 'data:image/') === 0) {
        return extractBase64ImageToFile($trimmed, $domain);
    }
    if (strpos($trimmed, 'blob:') === 0) {
        return $trimmed;
    }

    // Determinar dominio base
    if (!$domain) {
        $host = $_SERVER['HTTP_HOST'] ?? 'www.casanovia.pe';
        if ($host === 'localhost' || strpos($host, '127.0.0.1') !== false || strpos($host, '3000') !== false) {
            $domain = 'https://www.casanovia.pe';
        } else {
            $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
            $domain = $scheme . '://' . $host;
        }
    }

    // Si ya es URL absoluta HTTP/HTTPS
    if (strpos($trimmed, 'http://') === 0 || strpos($trimmed, 'https://') === 0) {
        if (preg_match('/http:\/\/(localhost:3000|127\.0\.0\.1:\d+)\/?/', $trimmed)) {
            return preg_replace('/http:\/\/(localhost:3000|127\.0\.0\.1:\d+)\/?/', rtrim($domain, '/') . '/', $trimmed);
        }
        return $trimmed;
    }

    // Rutas relativas
    $cleanPath = preg_replace('/^(\.\/|\.\.\/)+/', '', $trimmed);
    if (strpos($cleanPath, 'cpanel-backend/uploads/') !== false) {
        $cleanPath = preg_replace('/.*cpanel-backend\/uploads\//', 'uploads/', $cleanPath);
    }
    if (strpos($cleanPath, '/') !== 0) {
        $cleanPath = '/' . $cleanPath;
    }

    return rtrim($domain, '/') . $cleanPath;
}

/**
 * Recorre recursivamente la estructura del documento JSON, convierte Base64 a archivos físicos
 * y normaliza todas las URLs de imágenes a absolutas.
 */
function processDocumentImages(&$data, $domain = null) {
    if (!is_array($data)) return;

    foreach ($data as $key => &$value) {
        if (is_array($value)) {
            processDocumentImages($value, $domain);
        } elseif (is_string($value)) {
            // Si cualquier string es un Base64 de imagen, extraerlo a archivo físico
            if (strpos($value, 'data:image/') === 0) {
                $value = extractBase64ImageToFile($value, $domain);
            } elseif (in_array($key, ['backgroundImage', 'webBackgroundImage', 'src', 'imageSrc', 'originalSrc', 'avatarUrl', 'photoUrl', 'qrCodeUrl', 'bgImage', 'url', 'imageUrl', 'thumbnailUrl', 'backgroundUrl'], true)) {
                $value = makeAbsoluteImageUrl($value, $domain);
            }
        }
    }
}

/**
 * Evalúa la calidad, riqueza y actualidad de un diseño para evitar que un borrador
 * obsoleto ("JLByR", 5 elementos) suplante el diseño real personalizado ("Terracota", 32 elementos).
 */
function getDesignQualityScore($doc) {
    if (!is_array($doc)) return 0;
    $elements = $doc['pages'][0]['elements'] ?? $doc['elements'] ?? [];
    if (!is_array($elements) || empty($elements)) return 0;

    $count = count($elements);
    $score = $count * 10;

    // Bonus for published timestamp or recency
    $publishedAt = $doc['metadata']['publishedAt'] ?? $doc['metadata']['lastModified'] ?? 0;
    if ($publishedAt > 0) {
        $score += 20;
    }

    foreach ($elements as $el) {
        $text = strtolower($el['content']['text'] ?? '');
        // Penalización a borradores viejos por defecto
        if (strpos($text, 'jlbyr') !== false) {
            $score -= 70;
        }
        if (strpos($text, 'novio & novia') !== false) {
            $score -= 30;
        }
        // Bonificación a textos reales personalizados del evento
        if (strpos($text, 'corintios') !== false || strpos($text, 'cenizas') !== false || strpos($text, 'huesos') !== false) {
            $score += 150;
        }
        if (strpos($text, 'pamela') !== false || strpos($text, 'jesus') !== false) {
            $score += 80;
        }
        // Bonificación por imágenes reales
        $src = $el['content']['src'] ?? $el['content']['url'] ?? $el['content']['photoUrl'] ?? '';
        if ($src && strlen($src) > 10) {
            $score += 35;
        }
        // Bonificación significativa a elementos con animaciones configuradas
        if (!empty($el['animation']) && is_array($el['animation'])) {
            $hasEnt = !empty($el['animation']['entrance']) && ($el['animation']['entrance']['type'] ?? 'none') !== 'none';
            $hasPerm = !empty($el['animation']['permanent']) && ($el['animation']['permanent']['type'] ?? 'none') !== 'none';
            $hasSpec = !empty($el['animation']['specialEffect']) && ($el['animation']['specialEffect'] ?? 'none') !== 'none';
            if ($hasEnt || $hasPerm || $hasSpec) {
                $score += 50;
            }
        }
    }
    return $score;
}

/**
 * Asegura la existencia física del archivo estático /published_invitations/{canonicalSlug}.json
 */
function ensurePublishedStaticFile($canonicalSlug, $document, $forceUpdate = false) {
    if (!$canonicalSlug || empty($document)) return;
    
    $publishedDirCandidates = [
        dirname(__DIR__) . '/published_invitations',          // public_html/published_invitations (cuando api está en public_html/api)
        dirname(dirname(__DIR__)) . '/published_invitations', // public_html/published_invitations (cuando api está en public_html/cpanel-backend/api)
        __DIR__ . '/../../published_invitations',
        __DIR__ . '/../published_invitations'
    ];
    $publishedDir = null;
    foreach ($publishedDirCandidates as $cand) {
        if (!is_dir($cand)) @mkdir($cand, 0755, true);
        if (is_dir($cand) && is_writable($cand)) {
            $publishedDir = $cand;
            break;
        }
    }
    if (!$publishedDir) {
        $publishedDir = dirname(__DIR__) . '/published_invitations';
        if (!is_dir($publishedDir)) @mkdir($publishedDir, 0755, true);
    }
    
    $staticTarget = $publishedDir . '/' . $canonicalSlug . '.json';
    $shouldWrite = $forceUpdate || !file_exists($staticTarget) || filesize($staticTarget) < 30;

    if (!$shouldWrite && file_exists($staticTarget)) {
        // Si el archivo existente tiene menos elementos que el nuevo documento, actualizar
        $existingContent = @json_decode(@file_get_contents($staticTarget), true);
        $existingElements = $existingContent['design']['document']['pages'][0]['elements'] ?? $existingContent['document']['pages'][0]['elements'] ?? [];
        $newElements = $document['pages'][0]['elements'] ?? $document['elements'] ?? [];
        if (count($newElements) > count($existingElements)) {
            $shouldWrite = true;
        }
    }

    if ($shouldWrite) {
        $staticSnapshot = [
            'canonicalSlug' => $canonicalSlug,
            'version' => $document['metadata']['version'] ?? 1,
            'publishedAt' => date('c'),
            'design' => [
                'document' => $document
            ]
        ];
        $staticJson = json_encode($staticSnapshot, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $tempFile = $publishedDir . '/.' . $canonicalSlug . '_' . uniqid() . '.tmp';
        if (@file_put_contents($tempFile, $staticJson, LOCK_EX) !== false) {
            @rename($tempFile, $staticTarget);
            @chmod($staticTarget, 0644);
        }
        if (file_exists($tempFile)) @unlink($tempFile);
    }
}

if ($method === 'GET') {
    // 1. Listar plantillas de WeddingCraft
    if ($action === 'list_templates' || $action === 'templates') {
        $stmt = $pdo->query("SELECT * FROM weddingcraft_templates ORDER BY updated_at DESC");
        $rows = $stmt->fetchAll();
        $templates = [];
        foreach ($rows as $r) {
            $parsed = json_decode($r['template_json'], true);
            if ($parsed) {
                processDocumentImages($parsed);
                $templates[] = $parsed;
            }
        }

        if (empty($templates)) {
            $tplDir = $base . '/weddingcraft/templates';
            if (is_dir($tplDir)) {
                $files = glob($tplDir . '/*.json');
                foreach ($files as $f) {
                    $content = @file_get_contents($f);
                    $t = @json_decode($content, true);
                    if ($t) {
                        processDocumentImages($t);
                        $templates[] = $t;
                    }
                }
            }
        }
        sendJson(['success' => true, 'templates' => $templates]);
    }

    // 2. Listar biblioteca de objetos de WeddingCraft
    if ($action === 'list_library' || $action === 'library') {
        $stmt = $pdo->query("SELECT * FROM weddingcraft_library ORDER BY created_at DESC");
        $rows = $stmt->fetchAll();
        $items = [];
        foreach ($rows as $r) {
            $el = json_decode($r['element_json'], true);
            if ($el) processDocumentImages($el);
            $items[] = [
                'id' => $r['id'],
                'templateName' => $r['template_name'],
                'savedBy' => $r['saved_by'],
                'createdAt' => strtotime($r['created_at']) * 1000,
                'element' => $el
            ];
        }

        if (empty($items)) {
            $libFile = $base . '/weddingcraft/library/library_items.json';
            if (file_exists($libFile)) {
                $content = @file_get_contents($libFile);
                $items = @json_decode($content, true) ?: [];
                foreach ($items as &$it) {
                    if (isset($it['element'])) processDocumentImages($it['element']);
                }
            }
        }
        sendJson(['success' => true, 'items' => $items]);
    }

    // 3. Obtener diseño publicado o borrador de una boda
    $weddingId = $_GET['wedding_id'] ?? $_GET['weddingId'] ?? $_GET['slug'] ?? null;
    $publishedOnly = !empty($_GET['published']);

    if ($weddingId) {
        $cleanId = preg_replace('/^(\d{4}-?|boda-|wedding-)/i', '', $weddingId);
        $cleanIdNoSuffix = preg_replace('/[-_]\d+$/i', '', $cleanId);
        $canonicalSlug = computeEventSlug($weddingId, null);
        $targetNoHyphen = str_replace(['-', '_'], '', $weddingId);
        
        // Extraer nombres clave para búsqueda tolerante (ej: pamela, jesus)
        $parts = preg_split('/[-_yY\s]+/', $cleanIdNoSuffix);
        $parts = array_values(array_filter($parts, function($p) { return strlen($p) >= 3; }));
        $name1 = $parts[0] ?? '';
        $name2 = $parts[1] ?? '';

        if (empty($name2) && strlen($cleanIdNoSuffix) >= 6) {
            if (preg_match('/^(pamela|erika|arianna|luciana|sofia|valeria|zenaida|ana)(.*)$/i', $cleanIdNoSuffix, $mNames)) {
                $name1 = $mNames[1];
                $name2 = $mNames[2];
            }
        }

        // Colección de candidatos para seleccionar el diseño más completo y autorizado
        $candidates = [];

        // A. Buscar en base de datos SQLite (weddingcraft_designs)
        try {
            $sql = "SELECT * FROM weddingcraft_designs WHERE (
                        wedding_id = ? 
                        OR id = ?
                        OR wedding_id = ?
                        OR id = ?
                        OR wedding_id = ?
                        OR id = ?
                        OR id = ?
                        OR wedding_id LIKE ? 
                        OR wedding_id LIKE ? 
                        OR (? != '' AND wedding_id LIKE ?)
                        OR (? != '' AND ? != '' AND wedding_id LIKE ? AND wedding_id LIKE ?)
                    ) " . ($publishedOnly ? "AND is_published = 1 " : "") . "ORDER BY is_published DESC, updated_at DESC LIMIT 5";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $weddingId,
                $weddingId,
                $canonicalSlug,
                $canonicalSlug,
                $targetNoHyphen,
                $targetNoHyphen,
                'pub_' . $weddingId,
                '%' . $cleanId . '%', 
                '%' . $cleanIdNoSuffix . '%',
                $name1,
                '%' . $name1 . '%',
                $name1,
                $name2,
                '%' . $name1 . '%',
                '%' . $name2 . '%'
            ]);
            $designsRows = $stmt->fetchAll();
            foreach ($designsRows as $r) {
                $doc = json_decode($r['document_json'], true);
                if ($doc) {
                    $candidates[] = [
                        'doc' => $doc,
                        'source' => 'weddingcraft_designs',
                        'score' => getDesignQualityScore($doc),
                        'id' => $r['id']
                    ];
                }
            }
        } catch (Exception $e) {}

        // B. Buscar en tabla de plantillas (weddingcraft_templates)
        // CRÍTICO: Si el usuario diseñó sobre "Terracota" o guardó como plantilla, esta contiene el diseño rico
        try {
            $tplStmt = $pdo->query("SELECT * FROM weddingcraft_templates ORDER BY updated_at DESC");
            while ($tRow = $tplStmt->fetch()) {
                $tDoc = json_decode($tRow['template_json'], true);
                if (!$tDoc) continue;
                $tName = strtolower($tRow['name'] ?? '');
                $tParent = strtolower($tDoc['parentEventId'] ?? $tDoc['metadata']['weddingId'] ?? '');
                
                $isMatch = false;
                if ($tName === 'terracota' || $tName === 'terracota2' || strpos($tName, 'terracota') !== false) {
                    $isMatch = true;
                }
                if ($name1 && (strpos($tName, $name1) !== false || strpos($tParent, $name1) !== false)) {
                    $isMatch = true;
                }
                if ($canonicalSlug && (strpos($tParent, $canonicalSlug) !== false || $tParent === $canonicalSlug)) {
                    $isMatch = true;
                }

                if ($isMatch) {
                    $candidates[] = [
                        'doc' => $tDoc,
                        'source' => 'weddingcraft_templates:' . ($tRow['name'] ?? 'tpl'),
                        'score' => getDesignQualityScore($tDoc) + 20, // Prioridad a plantillas activas
                        'id' => $tRow['id']
                    ];
                }
            }
        } catch (Exception $e) {}

        // C. Buscar en archivo JSON individual de la boda en data/weddingcraft/published/
        $candidateFiles = [
            $weddingId,
            $canonicalSlug,
            $targetNoHyphen,
            $cleanId,
            $cleanIdNoSuffix,
            'boda-' . $cleanId,
            'boda-' . $cleanIdNoSuffix
        ];
        if (!empty($name1) && !empty($name2)) {
            $candidateFiles[] = $name1 . '-' . $name2;
            $candidateFiles[] = $name1 . 'y' . $name2;
            $candidateFiles[] = 'boda-' . $name1 . '-' . $name2;
        }

        foreach (array_unique($candidateFiles) as $cfId) {
            $jsonPath = $base . '/weddingcraft/published/' . $cfId . '.json';
            if (file_exists($jsonPath) && filesize($jsonPath) > 20) {
                $fData = json_decode(file_get_contents($jsonPath), true);
                $fDoc = $fData['design']['document'] ?? $fData['document'] ?? $fData;
                if ($fDoc && (isset($fDoc['pages']) || isset($fDoc['elements']))) {
                    $candidates[] = [
                        'doc' => $fDoc,
                        'source' => 'published_file:' . $cfId,
                        'score' => getDesignQualityScore($fDoc),
                        'id' => 'file_' . $cfId
                    ];
                }
            }
        }

        // D. Buscar si la boda existe en la tabla weddings de SQLite y tiene weddingCraftDesign integrado
        try {
            $stmtWed = $pdo->prepare("SELECT wedding_data_json FROM weddings WHERE id = ? OR slug = ? OR id = ? OR slug = ? OR id LIKE ? OR couple_names LIKE ? OR (? != '' AND couple_names LIKE ?) OR (? != '' AND ? != '' AND (id LIKE ? OR couple_names LIKE ?) AND (id LIKE ? OR couple_names LIKE ?)) LIMIT 1");
            $stmtWed->execute([
                $weddingId,
                $weddingId,
                $canonicalSlug,
                $canonicalSlug,
                '%' . $cleanId . '%',
                '%' . $cleanId . '%',
                $name1,
                '%' . $name1 . '%',
                $name1,
                $name2,
                '%' . $name1 . '%',
                '%' . $name1 . '%',
                '%' . $name2 . '%',
                '%' . $name2 . '%'
            ]);
            $wRow = $stmtWed->fetch();
            if ($wRow) {
                $wData = json_decode($wRow['wedding_data_json'] ?? '{}', true) ?: [];
                $wDesign = $wData['weddingCraftDesign'] ?? $wData['publishedDesign'] ?? null;
                if ($wDesign && (!empty($wDesign['pages'][0]['elements']) || !empty($wDesign['elements']))) {
                    $candidates[] = [
                        'doc' => $wDesign,
                        'source' => 'weddings_table',
                        'score' => getDesignQualityScore($wDesign),
                        'id' => 'wed_' . ($wData['id'] ?? $weddingId)
                    ];
                }
            }
        } catch (Exception $e) {}

        // E. Ordenar candidatos por puntaje de calidad descendente
        if (!empty($candidates)) {
            usort($candidates, function($a, $b) {
                return $b['score'] - $a['score'];
            });

            $best = $candidates[0];
            $bestDoc = $best['doc'];

            // Normalizar a páginas si viniera en formato plano de elementos
            if (!isset($bestDoc['pages'][0]['elements']) && !empty($bestDoc['elements'])) {
                $bestDoc = [
                    'id' => $bestDoc['id'] ?? uniqid('doc_'),
                    'parentEventId' => $canonicalSlug,
                    'canvas' => $bestDoc['canvas'] ?? ['width' => 720, 'height' => 1280],
                    'pages' => [
                        ['id' => 'page-1', 'name' => 'Portada', 'elements' => $bestDoc['elements']]
                    ]
                ];
            }

            // Procesar imágenes y extraer cualquier Base64 residual a archivos físicos
            processDocumentImages($bestDoc);

            // Generar o refrescar Snapshot Estático físico en /published_invitations/
            ensurePublishedStaticFile($canonicalSlug, $bestDoc, true);

            // Asegurar que weddingcraft_designs en SQLite tenga este mejor diseño
            try {
                $bestJson = json_encode($bestDoc, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
                $stSync = $pdo->prepare("INSERT OR REPLACE INTO weddingcraft_designs (id, wedding_id, document_json, is_published, updated_at) VALUES (?, ?, ?, 1, CURRENT_TIMESTAMP)");
                $stSync->execute([$canonicalSlug, $canonicalSlug, $bestJson]);
            } catch (Exception $e) {}

            sendJson([
                'success' => true,
                'design' => [
                    'id' => $canonicalSlug,
                    'wedding_id' => $weddingId,
                    'canonicalSlug' => $canonicalSlug,
                    'is_published' => 1,
                    'document' => $bestDoc,
                    'source' => $best['source']
                ]
            ]);
        }

        sendJson(['success' => false, 'error' => 'No hay diseño guardado para esta boda.'], 404);
    }

    sendJson(['success' => false, 'error' => 'Parámetro requerido.'], 400);
}

if ($method === 'POST') {
    $body = getBody();
    $postAction = $body['action'] ?? $action;

    // 1. Guardar plantilla en el hosting
    if ($postAction === 'save_template') {
        $template = $body['template'] ?? $body;
        $id = $template['id'] ?? uniqid('tpl_');
        $name = $template['name'] ?? 'Nueva Plantilla';
        $author = $template['author'] ?? 'WeddingCraft';
        
        processDocumentImages($template);
        $templateJson = json_encode($template, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

        try {
            $stmt = $pdo->prepare("INSERT INTO weddingcraft_templates (id, name, author, template_json, updated_at) 
                                   VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
                                   ON CONFLICT(id) DO UPDATE SET 
                                   name=excluded.name, 
                                   author=excluded.author, 
                                   template_json=excluded.template_json, 
                                   updated_at=CURRENT_TIMESTAMP");
            $stmt->execute([$id, $name, $author, $templateJson]);
        } catch (Exception $e) {
            $stmtFallback = $pdo->prepare("REPLACE INTO weddingcraft_templates (id, name, author, template_json) VALUES (?, ?, ?, ?)");
            $stmtFallback->execute([$id, $name, $author, $templateJson]);
        }

        $tplPath = $base . '/weddingcraft/templates/' . $id . '.json';
        @file_put_contents($tplPath, $templateJson);

        sendJson(['success' => true, 'id' => $id, 'message' => 'Plantilla guardada exitosamente en tu hosting.']);
    }

    // 2. Guardar objeto en biblioteca de WeddingCraft en el hosting
    if ($postAction === 'save_library') {
        $item = $body['item'] ?? $body;
        $id = $item['id'] ?? uniqid('lib_');
        $templateName = $item['templateName'] ?? 'General';
        $savedBy = $item['savedBy'] ?? 'WeddingCraft Studio';
        $element = $item['element'] ?? $item;
        
        processDocumentImages($element);
        $elementJson = json_encode($element, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

        $stmt = $pdo->prepare("INSERT OR REPLACE INTO weddingcraft_library (id, template_name, element_json, saved_by) VALUES (?, ?, ?, ?)");
        $stmt->execute([$id, $templateName, $elementJson, $savedBy]);

        $libFile = $base . '/weddingcraft/library/library_items.json';
        $existing = [];
        if (file_exists($libFile)) {
            $existing = json_decode(file_get_contents($libFile), true) ?: [];
        }
        $existing = array_values(array_filter($existing, function($i) use ($id) { return ($i['id'] ?? '') !== $id; }));
        array_unshift($existing, [
            'id' => $id,
            'templateName' => $templateName,
            'savedBy' => $savedBy,
            'createdAt' => time() * 1000,
            'element' => json_decode($elementJson, true)
        ]);
        @file_put_contents($libFile, json_encode($existing, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

        sendJson(['success' => true, 'id' => $id, 'message' => 'Objeto guardado en biblioteca en tu hosting.']);
    }

    // 3. Guardar diseño publicado o borrador de boda en el hosting
    $rawWeddingId = $body['weddingId'] ?? $body['wedding_id'] ?? '';
    $document = $body['document'] ?? $body;
    
    // Resolve canonical slug for this wedding
    $canonicalSlug = $rawWeddingId;
    if ($rawWeddingId) {
        try {
            $stW = $pdo->prepare("SELECT couple_names, wedding_date, slug FROM weddings WHERE id = ? OR slug = ? LIMIT 1");
            $stW->execute([$rawWeddingId, $rawWeddingId]);
            $wRow = $stW->fetch();
            if ($wRow) {
                $canonicalSlug = computeEventSlug($wRow['couple_names'], $wRow['wedding_date']);
            } else {
                $canonicalSlug = computeEventSlug($rawWeddingId, null);
            }
        } catch (Exception $e) {
            $canonicalSlug = computeEventSlug($rawWeddingId, null);
        }
    }
    if (!$canonicalSlug) $canonicalSlug = 'evento';

    if (isset($document['metadata'])) {
        $document['metadata']['weddingId'] = $canonicalSlug;
    }

    // Extraer imágenes Base64 a archivos físicos y convertir a URLs absolutas
    processDocumentImages($document);
    $documentJson = json_encode($document, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    $isPublished = (!empty($body['isPublished']) || !empty($body['is_published']) || $action === 'publish') ? 1 : 0;

    try {
        $stmt = $pdo->prepare("INSERT INTO weddingcraft_designs (id, wedding_id, document_json, is_published, updated_at) 
                               VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
                               ON CONFLICT(id) DO UPDATE SET 
                               wedding_id=excluded.wedding_id, 
                               document_json=excluded.document_json, 
                               is_published=excluded.is_published, 
                               updated_at=CURRENT_TIMESTAMP");
        $stmt->execute([$canonicalSlug, $canonicalSlug, $documentJson, $isPublished]);
    } catch (Exception $e) {
        $stmtFallback = $pdo->prepare("REPLACE INTO weddingcraft_designs (id, wedding_id, document_json, is_published) VALUES (?, ?, ?, ?)");
        $stmtFallback->execute([$canonicalSlug, $canonicalSlug, $documentJson, $isPublished]);
    }

    // Actualizar también weddings table en SQLite para mantener sincronía 100%
    try {
        $stGetW = $pdo->prepare("SELECT wedding_data_json FROM weddings WHERE id = ? OR slug = ? LIMIT 1");
        $stGetW->execute([$canonicalSlug, $canonicalSlug]);
        $wRowExisting = $stGetW->fetch();
        if ($wRowExisting) {
            $wDataObj = json_decode($wRowExisting['wedding_data_json'] ?? '{}', true) ?: [];
            $wDataObj['weddingCraftDesign'] = $document;
            $wDataObj['updatedAt'] = date('c');
            $upJson = json_encode($wDataObj, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
            $stUpW = $pdo->prepare("UPDATE weddings SET wedding_data_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? OR slug = ?");
            $stUpW->execute([$upJson, $canonicalSlug, $canonicalSlug]);
        }
    } catch (Exception $e) {}

    // 4. GENERAR SNAPSHOT ESTÁTICO DIRECTO EN /published_invitations/{canonicalSlug}.json
    ensurePublishedStaticFile($canonicalSlug, $document, true);

    // Copia redundante en data/weddingcraft/published/ para histórico
    $pubPath = $base . '/weddingcraft/published/' . $canonicalSlug . '.json';
    $staticSnapshot = [
        'canonicalSlug' => $canonicalSlug,
        'version' => $document['metadata']['version'] ?? 1,
        'publishedAt' => date('c'),
        'design' => [
            'document' => $document
        ]
    ];
    @file_put_contents($pubPath, json_encode($staticSnapshot, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));

    sendJson([
        'success' => true,
        'id' => $canonicalSlug,
        'wedding_id' => $canonicalSlug,
        'canonicalSlug' => $canonicalSlug,
        'staticUrl' => '/published_invitations/' . $canonicalSlug . '.json',
        'message' => 'Diseño publicado exitosamente con Snapshot estático directo.'
    ]);
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    $type = $_GET['type'] ?? 'design';

    if ($type === 'template' && $id) {
        $stmt = $pdo->prepare("DELETE FROM weddingcraft_templates WHERE id = ?");
        $stmt->execute([$id]);
        $tplPath = $base . '/weddingcraft/templates/' . $id . '.json';
        if (file_exists($tplPath)) @unlink($tplPath);
        sendJson(['success' => true, 'message' => 'Plantilla eliminada.']);
    }

    if ($type === 'library' && $id) {
        $stmt = $pdo->prepare("DELETE FROM weddingcraft_library WHERE id = ?");
        $stmt->execute([$id]);
        $libFile = $base . '/weddingcraft/library/library_items.json';
        if (file_exists($libFile)) {
            $existing = json_decode(file_get_contents($libFile), true) ?: [];
            $existing = array_values(array_filter($existing, function($i) use ($id) { return ($i['id'] ?? '') !== $id; }));
            @file_put_contents($libFile, json_encode($existing, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
        }
        sendJson(['success' => true, 'message' => 'Objeto de biblioteca eliminado.']);
    }

    sendJson(['success' => false, 'error' => 'Parámetros inválidos.'], 400);
}
