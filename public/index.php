<?php
/**
 * Casanovia Dynamic Entry Point (Open Graph & SEO SSR Meta Injector)
 *
 * Intercepta peticiones con ?boda=<slug> (WhatsApp, Facebook, X/Twitter, Telegram, navegadores)
 * y actualiza <title>, meta[name="description"], og:title, og:description, og:url,
 * twitter:title y twitter:description en el HTML inicial antes de enviarlo al cliente.
 *
 * Compatible con PHP 7.4 - 8.4+ en cPanel / Apache / LiteSpeed / Nginx.
 */

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-cache, no-store, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

$indexHtmlPath = __DIR__ . '/index.html';
if (!file_exists($indexHtmlPath)) {
    http_response_code(404);
    echo '<!doctype html><html lang="es"><head><meta charset="UTF-8"><title>Casanovia</title></head><body>Aplicación no disponible.</body></html>';
    exit;
}

$html = @file_get_contents($indexHtmlPath);
if ($html === false) {
    http_response_code(500);
    echo '<!doctype html><html lang="es"><head><meta charset="UTF-8"><title>Casanovia</title></head><body>Error cargando la página.</body></html>';
    exit;
}

/**
 * Extrae el parámetro de boda de la query string (?boda=, ?wedding=, ?w=, ?evento=)
 * o de rutas amigables (/invitacion/<slug>, /boda/<slug>).
 */
function ogExtractBodaParam(): string {
    $queryParams = $_GET;
    $requestUri = (string)($_SERVER['REQUEST_URI'] ?? '');
    if (empty($queryParams) && strpos($requestUri, '?') !== false) {
        $qStr = (string)parse_url($requestUri, PHP_URL_QUERY);
        if ($qStr !== '') {
            parse_str($qStr, $queryParams);
        }
    }

    foreach (['boda', 'wedding', 'w', 'evento'] as $key) {
        if (!empty($queryParams[$key]) && is_string($queryParams[$key])) {
            return trim($queryParams[$key]);
        }
    }

    $path = (string)parse_url($requestUri, PHP_URL_PATH);
    if ($path !== '' && preg_match('#^/(?:invitacion|boda)/([^/?#]+)#i', $path, $m)) {
        return trim(urldecode($m[1]));
    }

    return '';
}

function ogNormalizeAsciiLower(string $str): string {
    if ($str === '') return '';
    if (function_exists('transliterator_transliterate')) {
        $trans = @transliterator_transliterate('Any-Latin; Latin-ASCII; Lower()', $str);
        if (is_string($trans) && $trans !== '') {
            $str = $trans;
        }
    }
    $utf8Map = [
        'á'=>'a', 'à'=>'a', 'ä'=>'a', 'â'=>'a', 'ã'=>'a', 'Á'=>'a', 'À'=>'a', 'Ä'=>'a', 'Â'=>'a', 'Ã'=>'a',
        'é'=>'e', 'è'=>'e', 'ë'=>'e', 'ê'=>'e', 'É'=>'e', 'È'=>'e', 'Ë'=>'e', 'Ê'=>'e',
        'í'=>'i', 'ì'=>'i', 'ï'=>'i', 'î'=>'i', 'Í'=>'i', 'Ì'=>'i', 'Ï'=>'i', 'Î'=>'i',
        'ó'=>'o', 'ò'=>'o', 'ö'=>'o', 'ô'=>'o', 'õ'=>'o', 'Ó'=>'o', 'Ò'=>'o', 'Ö'=>'o', 'Ô'=>'o', 'Õ'=>'o',
        'ú'=>'u', 'ù'=>'u', 'ü'=>'u', 'û'=>'u', 'Ú'=>'u', 'Ù'=>'u', 'Ü'=>'u', 'Û'=>'u',
        'ñ'=>'n', 'Ñ'=>'n', 'ç'=>'c', 'Ç'=>'c'
    ];
    $str = strtr($str, $utf8Map);
    return function_exists('mb_strtolower') ? mb_strtolower($str, 'UTF-8') : strtolower($str);
}

function ogComputeEventSlug($data, $dateArg = null): string {
    if (is_array($data)) {
        $idStr = (string)($data['id'] ?? '');
        $couple = (string)(($data['coupleNames'] ?? '') ?: ($data['title'] ?? '') ?: ($data['settings']['coupleNames'] ?? '') ?: $idStr ?: 'evento');
        $weddingDate = $dateArg ?: (($data['weddingDate'] ?? '') ?: ($data['wedding_date'] ?? '') ?: ($data['date'] ?? '') ?: ($data['settings']['weddingDate'] ?? '') ?: ($data['settings']['wedding_date'] ?? '') ?: ($data['settings']['date'] ?? null));
    } else {
        $idStr = (string)($data ?? '');
        $couple = $idStr ?: 'evento';
        $weddingDate = $dateArg;
    }

    $knownDates = [
        'juanjuana' => '0919',
        'erikayemar' => '1128',
        'anaedu' => '0919',
        'zenaidaronny' => '0912',
        'clinicaauna' => '0903',
        'aunaclinica' => '0903',
        'ariannatomas' => '0320',
        'ellael' => '0320',
        'lucianamateo' => '0710',
        'sofiatu' => '0918',
        'sofiat' => '0918',
        'valeriasantiago' => '0213',
        'delecapy' => '0110',
        'jhonanabell' => '1212',
        'pamelajesus' => '1212',
        'jesuspamela' => '1212',
    ];

    $s = preg_replace('/^0101[-_]?/i', '', $couple);
    $s = preg_replace('/^(boda|wedding)[-_]?/i', '', $s);
    $s = preg_replace('/^\d{4}[-_]?/', '', $s);

    $cleanNames = ogNormalizeAsciiLower((string)$s);
    $cleanNames = preg_replace('/\b(y|e|and)\b/i', '', $cleanNames);
    $cleanNames = str_replace('&', '', $cleanNames);
    $cleanNames = preg_replace('/[^a-z0-9]/', '', $cleanNames);
    $cleanNames = str_replace(['juanyjuana', 'deleycapy', 'zenaidayronny'], ['juanjuana', 'delecapy', 'zenaidaronny'], $cleanNames);

    $cleanCouple = preg_replace('/\d+$/', '', $cleanNames);
    if (!$cleanCouple) $cleanCouple = 'evento';

    $mm = null;
    $dd = null;

    if ($weddingDate) {
        if (preg_match('/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/', (string)$weddingDate, $m)) {
            $mm = str_pad($m[2], 2, '0', STR_PAD_LEFT);
            $dd = str_pad($m[3], 2, '0', STR_PAD_LEFT);
        }
    }

    if (!$mm || !$dd || ($mm === '01' && $dd === '01')) {
        if (preg_match('/(?<!0101)(?<!\d)(\d{2})(\d{2})[-_]/', $idStr, $mEmb) || preg_match('/(?<!0101)(?<!\d)(\d{2})(\d{2})[-_]/', $couple, $mEmb)) {
            if ($mEmb[1] !== '01') {
                $mm = $mEmb[1];
                $dd = $mEmb[2];
            }
        }
    }

    if ((!$mm || !$dd || ($mm === '01' && $dd === '01')) && isset($knownDates[$cleanCouple])) {
        $kDate = $knownDates[$cleanCouple];
        $mm = substr($kDate, 0, 2);
        $dd = substr($kDate, 2, 2);
    }

    if (!$mm || !$dd) {
        $mm = '01';
        $dd = '01';
    }

    return $mm . $dd . '-' . $cleanCouple;
}

function ogNormalizeCoupleSlugKey(string $name): string {
    $norm = ogNormalizeAsciiLower($name);
    $norm = preg_replace('/\b(y|e|and)\b/i', '', $norm);
    $norm = str_replace('&', '', $norm);
    return (string)preg_replace('/[^a-z0-9]/', '', $norm);
}

function ogMatchWeddingRecord(array $w, string $targetParam, string $targetCanonical, string $targetNoHyphen, string $cleanWithoutDate): bool {
    $wId = strtolower(trim((string)($w['id'] ?? '')));
    $wSlug = strtolower(trim((string)($w['slug'] ?? '')));
    $targetLower = strtolower(trim($targetParam));
    $canonicalLower = strtolower(trim($targetCanonical));
    $noHyphenLower = strtolower(trim($targetNoHyphen));
    $cleanLower = strtolower(trim($cleanWithoutDate));

    if ($wId !== '' && ($wId === $targetLower || $wId === $canonicalLower || str_replace(['-', '_'], '', $wId) === $noHyphenLower)) {
        return true;
    }
    if ($wSlug !== '' && ($wSlug === $targetLower || $wSlug === $canonicalLower || str_replace(['-', '_'], '', $wSlug) === $noHyphenLower)) {
        return true;
    }

    $computed = strtolower(ogComputeEventSlug($w));
    if ($computed !== '' && ($computed === $canonicalLower || $computed === $targetLower || str_replace(['-', '_'], '', $computed) === $noHyphenLower)) {
        return true;
    }

    $couple = (string)($w['settings']['coupleNames'] ?? $w['coupleNames'] ?? $w['title'] ?? $w['couple_names'] ?? '');
    if ($cleanLower !== '' && $couple !== '') {
        $coupleKey = ogNormalizeCoupleSlugKey($couple);
        if ($coupleKey !== '' && ($coupleKey === $cleanLower || strpos($coupleKey, $cleanLower) !== false || strpos($cleanLower, $coupleKey) !== false)) {
            return true;
        }
    }

    return false;
}

function ogExtractWeddingFromRow(array $row): array {
    $parsed = [];
    if (!empty($row['wedding_data_json']) && is_string($row['wedding_data_json'])) {
        $decoded = @json_decode($row['wedding_data_json'], true);
        if (is_array($decoded)) {
            $parsed = $decoded;
        }
    }
    if (!empty($row['settings_json']) && is_string($row['settings_json']) && empty($parsed['settings'])) {
        $decodedSettings = @json_decode($row['settings_json'], true);
        if (is_array($decodedSettings)) {
            $parsed['settings'] = $decodedSettings;
        }
    }
    if (empty($parsed['id']) && !empty($row['id'])) $parsed['id'] = $row['id'];
    if (empty($parsed['slug']) && !empty($row['slug'])) $parsed['slug'] = $row['slug'];
    if (empty($parsed['title']) && !empty($row['title'])) $parsed['title'] = $row['title'];
    if (empty($parsed['coupleNames']) && !empty($row['couple_names'])) $parsed['coupleNames'] = $row['couple_names'];
    if (empty($parsed['weddingDate']) && !empty($row['wedding_date'])) $parsed['weddingDate'] = $row['wedding_date'];
    return $parsed;
}

function ogFindWeddingInDatabase(string $targetParam): ?array {
    if ($targetParam === '') return null;

    $cleanId = preg_replace('/[-_]\d+$/', '', str_ireplace(['boda-', 'wedding-'], '', $targetParam));
    $cleanWithoutDate = (string)preg_replace('/^\d{4}-?/', '', (string)$cleanId);
    $targetCanonical = ogComputeEventSlug($targetParam, null);
    $targetNoHyphen = str_replace(['-', '_'], '', $targetParam);

    $parts = preg_split('/[-_yY\s]+/', $cleanWithoutDate);
    $parts = array_values(array_filter($parts ?: [], function ($p) {
        return strlen($p) >= 3;
    }));
    $name1 = $parts[0] ?? '';
    $name2 = $parts[1] ?? '';

    if ($name2 === '' && strlen($cleanWithoutDate) >= 6) {
        if (preg_match('/^(pamela|erika|arianna|luciana|sofia|valeria|zenaida|ana)(.*)$/i', $cleanWithoutDate, $mNames)) {
            $name1 = $mNames[1];
            $name2 = $mNames[2];
        }
    }

    $apiCandidates = [
        __DIR__ . '/api',
        __DIR__ . '/cpanel-backend/api',
    ];

    // 1. Intentar MySQL si está configurado por entorno (igual que db.php)
    $useMysql = in_array(strtolower((string)getenv('CASANOVIA_USE_MYSQL')), ['1', 'true', 'yes'], true);
    $mysqlDb = (string)(getenv('CASANOVIA_DB_NAME') ?: '');
    if ($useMysql && $mysqlDb !== '') {
        try {
            $mysqlHost = (string)(getenv('CASANOVIA_DB_HOST') ?: 'localhost');
            $mysqlUser = (string)(getenv('CASANOVIA_DB_USER') ?: '');
            $mysqlPass = (string)(getenv('CASANOVIA_DB_PASS') ?: '');
            $pdo = new PDO(
                "mysql:host={$mysqlHost};dbname={$mysqlDb};charset=utf8mb4",
                $mysqlUser,
                $mysqlPass,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]
            );
            $matched = ogQueryWeddingsPdo($pdo, $targetParam, $targetCanonical, $targetNoHyphen, $cleanWithoutDate, $name1, $name2);
            if ($matched !== null) return $matched;
        } catch (Throwable $e) {
            // Continuar con SQLite / JSON
        }
    }

    // 2. Buscar en SQLite, archivos JSON de bodas y seed.json dentro de los directorios API
    foreach ($apiCandidates as $apiDir) {
        $dataDir = $apiDir . '/data';
        $sqlitePath = $dataDir . '/casanovia.sqlite';

        if (file_exists($sqlitePath) && is_readable($sqlitePath)) {
            try {
                $pdo = new PDO('sqlite:' . $sqlitePath);
                $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
                $matched = ogQueryWeddingsPdo($pdo, $targetParam, $targetCanonical, $targetNoHyphen, $cleanWithoutDate, $name1, $name2);
                if ($matched !== null) return $matched;
            } catch (Throwable $e) {
                // Continuar con archivos JSON
            }
        }

        // Archivos JSON individuales en data/weddings/{slug}.json
        $weddingsDir = $dataDir . '/weddings';
        if (is_dir($weddingsDir)) {
            $directFiles = [
                $weddingsDir . '/' . basename($targetParam) . '.json',
                $weddingsDir . '/' . basename($targetCanonical) . '.json',
                $weddingsDir . '/' . basename($targetNoHyphen) . '.json',
                $weddingsDir . '/' . basename((string)$cleanId) . '.json',
            ];
            foreach ($directFiles as $filePath) {
                if (file_exists($filePath) && is_readable($filePath) && filesize($filePath) > 10) {
                    $wData = @json_decode((string)@file_get_contents($filePath), true);
                    if (is_array($wData) && !empty($wData)) {
                        return $wData;
                    }
                }
            }

            $allFiles = @glob($weddingsDir . '/*.json');
            if (is_array($allFiles)) {
                foreach ($allFiles as $wf) {
                    $wData = @json_decode((string)@file_get_contents($wf), true);
                    if (is_array($wData) && ogMatchWeddingRecord($wData, $targetParam, $targetCanonical, $targetNoHyphen, $cleanWithoutDate)) {
                        return $wData;
                    }
                }
            }
        }

        // seed.json fallback
        $seedFile = $dataDir . '/seed.json';
        if (file_exists($seedFile) && is_readable($seedFile)) {
            $seedData = @json_decode((string)@file_get_contents($seedFile), true);
            if (!empty($seedData['weddings']) && is_array($seedData['weddings'])) {
                foreach ($seedData['weddings'] as $sw) {
                    if (is_array($sw) && ogMatchWeddingRecord($sw, $targetParam, $targetCanonical, $targetNoHyphen, $cleanWithoutDate)) {
                        return $sw;
                    }
                }
            }
        }
    }

    return null;
}

function ogQueryWeddingsPdo(PDO $pdo, string $targetParam, string $targetCanonical, string $targetNoHyphen, string $cleanWithoutDate, string $name1, string $name2): ?array {
    try {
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
        ) ORDER BY is_active DESC, updated_at DESC LIMIT 1");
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
        if (is_array($row)) {
            $parsed = ogExtractWeddingFromRow($row);
            if (!empty($parsed)) return $parsed;
        }
    } catch (Throwable $e) {
        // Fallback a escaneo completo
    }

    try {
        $allStmt = $pdo->query("SELECT * FROM weddings ORDER BY is_active DESC, updated_at DESC");
        if ($allStmt) {
            while ($wRow = $allStmt->fetch()) {
                if (!is_array($wRow)) continue;
                $parsed = ogExtractWeddingFromRow($wRow);
                if (ogMatchWeddingRecord($parsed, $targetParam, $targetCanonical, $targetNoHyphen, $cleanWithoutDate)) {
                    return $parsed;
                }
            }
        }
    } catch (Throwable $e) {
        // Ignorar si la tabla aún no existe
    }

    return null;
}

function ogReplaceOrInsertTag(string $html, string $pattern, string $replacementTag): string {
    $count = 0;
    $updated = @preg_replace_callback($pattern, function () use ($replacementTag) {
        return $replacementTag;
    }, $html, 1, $count);

    if ($updated !== null && $count > 0) {
        return $updated;
    }

    // Si la etiqueta no estaba presente en el <head>, inyectarla antes de </head>
    $withInserted = @preg_replace_callback('/<\/head>/i', function () use ($replacementTag) {
        return "  " . $replacementTag . "\n  </head>";
    }, $html, 1);

    return $withInserted !== null ? $withInserted : $html;
}

$bodaParam = ogExtractBodaParam();

if ($bodaParam !== '') {
    $wedding = ogFindWeddingInDatabase($bodaParam);

    if (is_array($wedding)) {
        $eventName = trim((string)(
            ($wedding['settings']['coupleNames'] ?? '')
            ?: ($wedding['coupleNames'] ?? '')
            ?: ($wedding['title'] ?? '')
            ?: ($wedding['couple_names'] ?? '')
        ));

        if ($eventName !== '') {
            $descriptionText = 'Invitación Virtual';

            $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
                || (isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443)
                || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower((string)$_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https');
            $scheme = $isHttps ? 'https' : 'http';
            $host = (string)($_SERVER['HTTP_HOST'] ?? 'www.casanovia.pe');
            $requestUri = (string)($_SERVER['REQUEST_URI'] ?? ('/?boda=' . rawurlencode($bodaParam)));
            $currentUrl = $scheme . '://' . $host . $requestUri;

            $flags = ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5;
            $safeTitle = htmlspecialchars($eventName, $flags, 'UTF-8');
            $safeDesc = htmlspecialchars($descriptionText, $flags, 'UTF-8');
            $safeUrl = htmlspecialchars($currentUrl, $flags, 'UTF-8');

            $html = ogReplaceOrInsertTag($html, '/<title\b[^>]*>.*?<\/title>/is', '<title>' . $safeTitle . '</title>');
            $html = ogReplaceOrInsertTag($html, '/<meta\b[^>]*\bname=["\']description["\'][^>]*\/?>/is', '<meta name="description" content="' . $safeDesc . '" />');
            $html = ogReplaceOrInsertTag($html, '/<meta\b[^>]*\bproperty=["\']og:title["\'][^>]*\/?>/is', '<meta property="og:title" content="' . $safeTitle . '" />');
            $html = ogReplaceOrInsertTag($html, '/<meta\b[^>]*\bproperty=["\']og:description["\'][^>]*\/?>/is', '<meta property="og:description" content="' . $safeDesc . '" />');
            $html = ogReplaceOrInsertTag($html, '/<meta\b[^>]*\bproperty=["\']og:url["\'][^>]*\/?>/is', '<meta property="og:url" content="' . $safeUrl . '" />');
            $html = ogReplaceOrInsertTag($html, '/<meta\b[^>]*\bname=["\']twitter:title["\'][^>]*\/?>/is', '<meta name="twitter:title" content="' . $safeTitle . '" />');
            $html = ogReplaceOrInsertTag($html, '/<meta\b[^>]*\bname=["\']twitter:description["\'][^>]*\/?>/is', '<meta name="twitter:description" content="' . $safeDesc . '" />');
            $html = ogReplaceOrInsertTag($html, '/<link\b[^>]*\brel=["\']canonical["\'][^>]*\/?>/is', '<link rel="canonical" href="' . $safeUrl . '" />');

            // Actualizar og:image / twitter:image si el evento tiene una imagen pública no-SVG configurada
            $candidateImage = trim((string)(
                ($wedding['coverImage'] ?? '')
                ?: ($wedding['heroImage'] ?? '')
                ?: ($wedding['settings']['coverImage'] ?? '')
                ?: ($wedding['settings']['heroImage'] ?? '')
            ));
            if ($candidateImage !== '' && stripos($candidateImage, 'data:') !== 0 && !preg_match('/\.svg(\?.*)?$/i', $candidateImage)) {
                if (preg_match('/^https?:\/\//i', $candidateImage)) {
                    $absoluteImageUrl = $candidateImage;
                } else {
                    $absoluteImageUrl = $scheme . '://' . $host . '/' . ltrim($candidateImage, '/');
                }
                $safeImage = htmlspecialchars($absoluteImageUrl, $flags, 'UTF-8');
                $html = ogReplaceOrInsertTag($html, '/<meta\b[^>]*\bproperty=["\']og:image["\'][^>]*\/?>/is', '<meta property="og:image" content="' . $safeImage . '" />');
                $html = ogReplaceOrInsertTag($html, '/<meta\b[^>]*\bname=["\']twitter:image["\'][^>]*\/?>/is', '<meta name="twitter:image" content="' . $safeImage . '" />');
            }
        }
    }
}

echo $html;
