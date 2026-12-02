<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/sync_events.php';

$pdo = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$base = getDataDir();

// Auto-sync if any wedding lacks a slug
try {
    $checkNullSlug = $pdo->query("SELECT COUNT(*) as unslugged FROM weddings WHERE slug IS NULL OR slug = ''")->fetch();
    if (!empty($checkNullSlug['unslugged']) && $checkNullSlug['unslugged'] > 0) {
        syncAllEventsAndLinks();
    }
} catch (Exception $e) {}

/**
 * Resuelve y retorna el diseño autoritativo más completo de una boda,
 * priorizando plantillas activas ricas ("Terracota", 32 elementos) sobre borradores viejos ("JLByR", 5 elementos).
 */
function resolveWeddingDesignForEvent($pdo, $wId, $cleanWithoutDate, $targetParam, $targetCanonical) {
    // 1. Snapshot estático directo
    $staticFile = dirname(dirname(__DIR__)) . '/published_invitations/' . $targetCanonical . '.json';
    if (file_exists($staticFile) && filesize($staticFile) > 100) {
        $staticData = @json_decode(@file_get_contents($staticFile), true);
        $sDoc = $staticData['design']['document'] ?? $staticData['document'] ?? null;
        if (!empty($sDoc['pages'][0]['elements']) && count($sDoc['pages'][0]['elements']) >= 10) {
            return $sDoc;
        }
    }

    $bestDoc = null;
    $maxScore = -1;

    // 2. Buscar en weddingcraft_designs
    try {
        $stD = $pdo->prepare("SELECT document_json FROM weddingcraft_designs WHERE wedding_id = ? OR id = ? OR wedding_id = ? OR id = ? OR wedding_id LIKE ? ORDER BY is_published DESC, updated_at DESC LIMIT 3");
        $stD->execute([$wId, $targetParam, $targetCanonical, 'pub_' . $targetCanonical, '%' . $cleanWithoutDate . '%']);
        while ($dRow = $stD->fetch()) {
            $doc = json_decode($dRow['document_json'] ?? '{}', true);
            if ($doc) {
                $score = count($doc['pages'][0]['elements'] ?? $doc['elements'] ?? []) * 10;
                $txt = json_encode($doc);
                if (stripos($txt, 'jlbyr') !== false) $score -= 60;
                if (stripos($txt, 'corintios') !== false) $score += 100;
                if ($score > $maxScore) {
                    $maxScore = $score;
                    $bestDoc = $doc;
                }
            }
        }
    } catch (Exception $e) {}

    // 3. Buscar en weddingcraft_templates (por si "Terracota" está en plantillas)
    try {
        $tplStmt = $pdo->query("SELECT template_json, name FROM weddingcraft_templates ORDER BY updated_at DESC");
        while ($tRow = $tplStmt->fetch()) {
            $tDoc = json_decode($tRow['template_json'] ?? '{}', true);
            if ($tDoc) {
                $tName = strtolower($tRow['name'] ?? '');
                $txt = json_encode($tDoc);
                $score = count($tDoc['pages'][0]['elements'] ?? $tDoc['elements'] ?? []) * 10;
                if (strpos($tName, 'terracota') !== false) $score += 80;
                if (stripos($txt, 'corintios') !== false) $score += 100;
                if (stripos($txt, 'pamela') !== false) $score += 50;
                if ($score > $maxScore) {
                    $maxScore = $score;
                    $bestDoc = $tDoc;
                }
            }
        }
    } catch (Exception $e) {}

    return $bestDoc;
}

if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    $slug = $_GET['slug'] ?? null;
    $targetParam = $id ?: $slug;

    if ($targetParam) {
        $cleanId = preg_replace('/[-_]\d+$/', '', str_replace(['boda-', 'wedding-'], '', $targetParam));
        $cleanWithoutDate = preg_replace('/^\d{4}-?/', '', $cleanId);
        $targetCanonical = computeEventSlug($targetParam, null);
        $targetNoHyphen = str_replace(['-', '_'], '', $targetParam);
        
        // Extraer posibles partes de nombres
        $parts = preg_split('/[-_yY\s]+/', $cleanWithoutDate);
        $parts = array_values(array_filter($parts, function($p) { return strlen($p) >= 3; }));
        $name1 = $parts[0] ?? '';
        $name2 = $parts[1] ?? '';

        // Si viene como 'pamelajesus' sin separadores, intentar detectar 'pamela'
        if (empty($name2) && strlen($cleanWithoutDate) >= 6) {
            if (preg_match('/^(pamela|erika|arianna|luciana|sofia|valeria|zenaida|ana)(.*)$/i', $cleanWithoutDate, $mNames)) {
                $name1 = $mNames[1];
                $name2 = $mNames[2];
            }
        }

        // 1. Buscar en SQLite con alta tolerancia
        $stmt = $pdo->prepare("SELECT * FROM weddings WHERE (
            id = ? 
            OR slug = ? 
            OR id = ?
            OR slug = ?
            OR id = ?
            OR slug = ?
            OR id LIKE ? 
            OR slug LIKE ?
            OR couple_names LIKE ? 
            OR (? != '' AND couple_names LIKE ?)
            OR (? != '' AND ? != '' AND couple_names LIKE ? AND couple_names LIKE ?)
        ) ORDER BY updated_at DESC LIMIT 1");
        $stmt->execute([
            $targetParam, 
            $targetParam, 
            $targetCanonical,
            $targetCanonical,
            $targetNoHyphen,
            $targetNoHyphen,
            '%' . $cleanWithoutDate . '%', 
            '%' . $cleanWithoutDate . '%',
            '%' . $cleanWithoutDate . '%',
            $name1,
            '%' . $name1 . '%',
            $name1, 
            $name2, 
            '%' . $name1 . '%', 
            '%' . $name2 . '%'
        ]);
        $row = $stmt->fetch();
        if ($row) {
            $parsed = json_decode($row['wedding_data_json'] ?? '{}', true) ?: [];
            if (!empty($parsed['id']) || !empty($row['id'])) {
                if (empty($parsed['id'])) $parsed['id'] = $row['id'];
                // Adjuntar diseño autoritativo si existe
                $bestDesign = resolveWeddingDesignForEvent($pdo, $row['id'], $cleanWithoutDate, $targetParam, $targetCanonical);
                if ($bestDesign) {
                    $parsed['weddingCraftDesign'] = $bestDesign;
                }
                sendJson(['success' => true, 'wedding' => $parsed]);
            }
        }

        // 1.1 Si aún no se encontró, escanear bodas calculando su slug canónico
        try {
            $allWeddingsStmt = $pdo->query("SELECT * FROM weddings");
            while ($wRow = $allWeddingsStmt->fetch()) {
                $parsed = json_decode($wRow['wedding_data_json'] ?? '{}', true) ?: [];
                $computed = computeEventSlug($wRow['couple_names'] ?? $parsed['coupleNames'] ?? '', $wRow['wedding_date'] ?? $parsed['weddingDate'] ?? null);
                $wId = $wRow['id'] ?? $parsed['id'] ?? '';
                $wSlug = $wRow['slug'] ?? $parsed['slug'] ?? '';

                if (
                    $computed === $targetCanonical ||
                    $computed === $targetParam ||
                    str_replace(['-', '_'], '', $computed) === $targetNoHyphen ||
                    $wId === $targetParam ||
                    str_replace(['-', '_'], '', $wId) === $targetNoHyphen ||
                    $wSlug === $targetParam ||
                    str_replace(['-', '_'], '', $wSlug) === $targetNoHyphen ||
                    ($cleanWithoutDate && stripos($computed, $cleanWithoutDate) !== false) ||
                    ($name1 && stripos($wRow['couple_names'] ?? '', $name1) !== false)
                ) {
                    if (empty($parsed['id'])) $parsed['id'] = $wId ?: $computed;
                    $bestDesign = resolveWeddingDesignForEvent($pdo, $wId, $cleanWithoutDate, $targetParam, $targetCanonical);
                    if ($bestDesign) {
                        $parsed['weddingCraftDesign'] = $bestDesign;
                    }
                    sendJson(['success' => true, 'wedding' => $parsed]);
                }
            }
        } catch (Exception $e) {}

        // 2. Buscar en archivo JSON individual en data/weddings/{weddingId}.json
        $candidatePaths = [
            $base . '/weddings/' . $targetParam . '.json',
            $base . '/weddings/' . $targetCanonical . '.json',
            $base . '/weddings/' . $targetNoHyphen . '.json',
            $base . '/weddings/' . $cleanId . '.json'
        ];
        foreach ($candidatePaths as $filePath) {
            if (file_exists($filePath) && filesize($filePath) > 10) {
                $wData = json_decode(file_get_contents($filePath), true);
                if ($wData) sendJson(['success' => true, 'wedding' => $wData]);
            }
        }

        // Buscar por coincidencia aproximada de archivo
        $weddingFiles = glob($base . '/weddings/*.json');
        foreach ($weddingFiles as $wf) {
            $baseName = basename($wf, '.json');
            if ($cleanWithoutDate && stripos($baseName, $cleanWithoutDate) !== false) {
                $wData = json_decode(file_get_contents($wf), true);
                if ($wData) sendJson(['success' => true, 'wedding' => $wData]);
            }
        }

        // 3. Buscar en seed.json
        $seedFile = $base . '/seed.json';
        if (file_exists($seedFile)) {
            $seedData = json_decode(file_get_contents($seedFile), true);
            if (!empty($seedData['weddings'])) {
                foreach ($seedData['weddings'] as $w) {
                    $wId = $w['id'] ?? '';
                    $wSlug = $w['slug'] ?? '';
                    if ($wId === $targetParam || $wSlug === $targetParam || $wId === $targetCanonical || ($cleanWithoutDate && stripos($wId, $cleanWithoutDate) !== false)) {
                        sendJson(['success' => true, 'wedding' => $w]);
                    }
                }
            }
        }

        sendJson(['success' => false, 'error' => 'Boda no encontrada.'], 404);
    }

    // List all weddings
    $stmt = $pdo->query("SELECT * FROM weddings ORDER BY wedding_date ASC, created_at DESC");
    $rows = $stmt->fetchAll();
    $rawList = [];
    foreach ($rows as $r) {
        $parsed = json_decode($r['wedding_data_json'] ?? '{}', true);
        if ($parsed && !empty($parsed['id'])) {
            $rawList[] = $parsed;
        } else {
            $rawList[] = [
                'id' => $r['id'],
                'coupleNames' => $r['couple_names'],
                'weddingDate' => $r['wedding_date'],
                'title' => $r['title'],
                'slug' => $r['slug']
            ];
        }
    }

    // Cargar también archivos en data/weddings/ para asegurar sincronía
    $files = glob($base . '/weddings/*.json');
    foreach ($files as $f) {
        $content = @file_get_contents($f);
        $w = @json_decode($content, true);
        if ($w && !empty($w['id'])) {
            $rawList[] = $w;
        }
    }

    // Fallback a seed.json si aún está vacío
    if (empty($rawList)) {
        $seedFile = $base . '/seed.json';
        if (file_exists($seedFile)) {
            $seedData = json_decode(@file_get_contents($seedFile), true);
            if (!empty($seedData['weddings'])) {
                $rawList = $seedData['weddings'];
            }
        }
    }

    // Desduplicar estricta y canónicamente por slug único (ej: 0919-anaedu)
    $grouped = [];
    foreach ($rawList as $item) {
        $cSlug = computeEventSlug($item);
        if (!$cSlug) continue;

        if (!isset($grouped[$cSlug])) {
            $grouped[$cSlug] = $item;
        } else {
            $curr = $grouped[$cSlug];
            $currIs0101 = (strpos($curr['id'] ?? '', '0101-') === 0);
            $newIs0101 = (strpos($item['id'] ?? '', '0101-') === 0);

            // Reemplazar si el actual era un prefijo 0101- y el nuevo es el ID canónico completo
            if ($currIs0101 && !$newIs0101) {
                $grouped[$cSlug] = $item;
            } elseif (count($item['guests'] ?? []) > count($curr['guests'] ?? [])) {
                $grouped[$cSlug] = $item;
            }
        }
    }

    $list = array_values($grouped);
    sendJson(['success' => true, 'weddings' => $list]);
}

if ($method === 'POST') {
    $body = getBody();
    $coupleNames = $body['coupleNames'] ?? $body['title'] ?? '';
    $weddingDate = $body['weddingDate'] ?? $body['settings']['weddingDate'] ?? date('Y-m-d');
    
    // Always compute canonical slug without 'y'
    $canonicalSlug = computeEventSlug($coupleNames, $weddingDate);
    
    $body['id'] = $canonicalSlug;
    $body['slug'] = $canonicalSlug;

    $userId = $body['createdByUserId'] ?? $body['userId'] ?? 'user-herly';
    $title = $coupleNames ?: 'Nuestra Boda';
    $fullJson = json_encode($body, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

    // 1. Guardar en SQLite
    $stmt = $pdo->prepare("INSERT INTO weddings (id, user_id, title, couple_names, slug, wedding_date, wedding_data_json, is_active, updated_at) 
                           VALUES (?, ?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP)
                           ON CONFLICT(id) DO UPDATE SET 
                           title=excluded.title, 
                           couple_names=excluded.couple_names, 
                           slug=excluded.slug, 
                           wedding_date=excluded.wedding_date, 
                           wedding_data_json=excluded.wedding_data_json, 
                           updated_at=CURRENT_TIMESTAMP");
    try {
        $stmt->execute([$canonicalSlug, $userId, $title, $coupleNames, $canonicalSlug, $weddingDate, $fullJson]);
    } catch (Exception $e) {
        $stmtFallback = $pdo->prepare("REPLACE INTO weddings (id, user_id, title, couple_names, slug, wedding_date, wedding_data_json, is_active) 
                                       VALUES (?, ?, ?, ?, ?, ?, ?, 1)");
        $stmtFallback->execute([$canonicalSlug, $userId, $title, $coupleNames, $canonicalSlug, $weddingDate, $fullJson]);
    }

    // 2. Guardar en archivo JSON individual en data/weddings/{canonicalSlug}.json
    $filePath = $base . '/weddings/' . $canonicalSlug . '.json';
    @file_put_contents($filePath, $fullJson);

    sendJson(['success' => true, 'id' => $canonicalSlug, 'slug' => $canonicalSlug, 'wedding' => $body, 'message' => 'Boda guardada en tu hosting.']);
}

if ($method === 'DELETE') {
    $targetId = $_GET['id'] ?? null;
    if ($targetId) {
        $canonicalSlug = computeEventSlug($targetId);
        $cleanName = preg_replace('/^0101[-_]?/i', '', $targetId);
        $cleanName = preg_replace('/^\d{4}[-_]?/', '', $cleanName);
        $cleanName = strtolower(preg_replace('/[^a-z0-9]/i', '', $cleanName));

        $targetSlugsToDelete = array_values(array_filter(array_unique([
            strtolower(trim($targetId)),
            strtolower(trim($canonicalSlug)),
            ($cleanName && strlen($cleanName) >= 4 && $cleanName !== 'evento') ? '0101-' . $cleanName : ''
        ])));

        // 1. Eliminar de la base de datos SQLite solo registros exactos
        if (!empty($targetSlugsToDelete)) {
            $inClause = implode(',', array_fill(0, count($targetSlugsToDelete), '?'));
            $stmt = $pdo->prepare("DELETE FROM weddings WHERE lower(id) IN ($inClause) OR lower(slug) IN ($inClause)");
            $stmt->execute(array_merge($targetSlugsToDelete, $targetSlugsToDelete));
        }

        // 2. Eliminar físicamente los archivos JSON asociados en data/weddings/
        foreach ($targetSlugsToDelete as $delSlug) {
            $wFile = $base . '/weddings/' . $delSlug . '.json';
            if (file_exists($wFile)) @unlink($wFile);

            $pFile = $base . '/weddingcraft/published/' . $delSlug . '.json';
            if (file_exists($pFile)) @unlink($pFile);

            $fFile = $base . '/floor_plans/' . $delSlug . '.json';
            if (file_exists($fFile)) @unlink($fFile);
        }

        // 3. Actualizar seed.json para remover el evento
        $seedFile = $base . '/seed.json';
        if (file_exists($seedFile)) {
            $seedData = json_decode(@file_get_contents($seedFile), true);
            if (!empty($seedData['weddings']) && is_array($seedData['weddings'])) {
                $seedData['weddings'] = array_values(array_filter($seedData['weddings'], function($w) use ($targetSlugsToDelete) {
                    $wId = strtolower($w['id'] ?? '');
                    $wSlug = strtolower($w['slug'] ?? '');
                    if (in_array($wId, $targetSlugsToDelete, true) || in_array($wSlug, $targetSlugsToDelete, true)) return false;
                    return true;
                }));
                @file_put_contents($seedFile, json_encode($seedData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
            }
        }

        // 4. Remover el evento de los permisos de usuarios
        $usrFile = $base . '/system_users.json';
        if (file_exists($usrFile)) {
            $uData = json_decode(@file_get_contents($usrFile), true);
            if (is_array($uData)) {
                foreach ($uData as &$u) {
                    foreach (['assignedWeddingIds', 'createdWeddingIds'] as $fld) {
                        if (!empty($u[$fld]) && is_array($u[$fld])) {
                            $u[$fld] = array_values(array_filter($u[$fld], function($wid) use ($targetSlugsToDelete) {
                                return !in_array(strtolower($wid), $targetSlugsToDelete, true);
                            }));
                        }
                    }
                }
                unset($u);
                @file_put_contents($usrFile, json_encode($uData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
            }
        }

        sendJson(['success' => true, 'message' => 'Boda eliminada del servidor.']);
    }
    sendJson(['success' => false, 'error' => 'ID requerido.'], 400);
}
