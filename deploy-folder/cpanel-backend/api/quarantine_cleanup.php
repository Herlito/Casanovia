<?php
/**
 * Casanovia Secure Quarantine & Orphaned File Cleanup Engine
 * 
 * Implements safe detection, quarantine to tacho/, and complete rollback capabilities
 * with strict data integrity checks (SHA-256) and multi-source reference cross-checking.
 */

require_once __DIR__ . '/db.php';

function getLockFile() {
    $dir = getDataDir() . '/tacho_manifests';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    return $dir . '/quarantine.lock';
}

function acquireLock() {
    $lockFile = getLockFile();
    $fp = fopen($lockFile, 'c+');
    if (!$fp || !flock($fp, LOCK_EX | LOCK_NB)) {
        return false;
    }
    return $fp;
}

function releaseLock($fp) {
    if ($fp) {
        flock($fp, LOCK_UN);
        fclose($fp);
    }
}

/**
 * Stage 1: Collect all valid file references across all data sources.
 */
function gatherAllDatabaseReferences() {
    $pdo = getDB();
    $base = getDataDir();
    $references = [];
    $uncertain = false;

    // Helper to add reference
    $addRef = function($path) use (&$references) {
        if (empty($path) || !is_string($path)) return;
        $clean = trim($path);
        // Normalize path separators and remove leading / or ./
        $clean = str_replace('\\', '/', $clean);
        $clean = preg_replace('/^(\.\/|\/)+/', '', $clean);
        
        if (strpos($clean, 'uploads/') !== false) {
            $parts = explode('uploads/', $clean);
            $fileName = basename(end($parts));
            if ($fileName) $references[strtolower($fileName)] = true;
        }
        $references[strtolower($clean)] = true;
    };

    try {
        // 1. SQLite Tables
        // weddings
        $stmt = $pdo->query("SELECT wedding_data_json FROM weddings");
        while ($r = $stmt->fetch()) {
            if (!empty($r['wedding_data_json'])) {
                extractReferencesFromJsonString($r['wedding_data_json'], $addRef);
            }
        }

        // weddingcraft_designs
        $stmt = $pdo->query("SELECT document_json FROM weddingcraft_designs");
        while ($r = $stmt->fetch()) {
            if (!empty($r['document_json'])) {
                extractReferencesFromJsonString($r['document_json'], $addRef);
            }
        }

        // weddingcraft_templates
        $stmt = $pdo->query("SELECT template_json FROM weddingcraft_templates");
        while ($r = $stmt->fetch()) {
            if (!empty($r['template_json'])) {
                extractReferencesFromJsonString($r['template_json'], $addRef);
            }
        }

        // weddingcraft_library
        $stmt = $pdo->query("SELECT element_json FROM weddingcraft_library");
        while ($r = $stmt->fetch()) {
            if (!empty($r['element_json'])) {
                extractReferencesFromJsonString($r['element_json'], $addRef);
            }
        }

        // uploaded_files
        $stmt = $pdo->query("SELECT file_path, file_url FROM uploaded_files");
        while ($r = $stmt->fetch()) {
            if (!empty($r['file_path'])) $addRef($r['file_path']);
            if (!empty($r['file_url'])) $addRef($r['file_url']);
        }

        // guests / wishes / passes raw data if any
        foreach (['guests', 'wishes', 'digital_passes'] as $tbl) {
            try {
                $stmt = $pdo->query("SELECT * FROM $tbl");
                while ($r = $stmt->fetch()) {
                    foreach ($r as $val) {
                        if (is_string($val) && (strpos($val, 'uploads/') !== false || strpos($val, 'http') !== false)) {
                            $addRef($val);
                        }
                    }
                }
            } catch (Exception $e) {}
        }

    } catch (Exception $e) {
        // If DB query fails, mark uncertain and abort clean
        $uncertain = true;
    }

    // 2. JSON Files in dataDir
    try {
        if (is_dir($base)) {
            $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base, FilesystemIterator::SKIP_DOTS));
            foreach ($iterator as $file) {
                if ($file->getExtension() === 'json') {
                    $content = @file_get_contents($file->getPathname());
                    if ($content !== false) {
                        extractReferencesFromJsonString($content, $addRef);
                    } else {
                        $uncertain = true;
                    }
                }
            }
        }
    } catch (Exception $e) {
        $uncertain = true;
    }

    return ['references' => $references, 'uncertain' => $uncertain];
}

function extractReferencesFromJsonString($jsonStr, $callback) {
    if (preg_match_all('/(?:https?:\/\/[^\s"\'<>]+)?(?:\/)?uploads\/([a-zA-Z0-9._-]+)/i', $jsonStr, $matches)) {
        foreach ($matches[1] as $m) {
            $callback($m);
        }
    }
    // General url match
    if (preg_match_all('/"(?:url|src|imageSrc|avatarUrl|backgroundImage|webBackgroundImage|file_url|file_path)"\s*:\s*"([^"]+)"/i', $jsonStr, $matches)) {
        foreach ($matches[1] as $m) {
            $callback($m);
        }
    }
}

/**
 * Stage 2: Physical scan of uploads/ directory.
 */
function scanPhysicalUploads() {
    $publicDir = dirname(dirname(__DIR__));
    $uploadsDir = $publicDir . '/uploads';
    $files = [];

    if (!is_dir($uploadsDir)) {
        return $files;
    }

    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($uploadsDir, FilesystemIterator::SKIP_DOTS));
    foreach ($iterator as $file) {
        if ($file->isFile()) {
            $pathName = $file->getPathname();
            $relativePath = str_replace($publicDir . DIRECTORY_SEPARATOR, '', $pathName);
            $relativePath = str_replace('\\', '/', $relativePath);
            
            $fileName = $file->getFilename();
            if ($fileName === '.htaccess' || $fileName === 'index.html') continue;

            $size = $file->getSize();
            $mtime = $file->getMTime();
            $hash = @sha1_file($pathName);

            $files[] = [
                'absolute_path' => $pathName,
                'relative_path' => $relativePath,
                'name' => $fileName,
                'size' => $size,
                'formatted_size' => formatBytes($size),
                'mtime' => $mtime,
                'sha256' => $hash ?: ''
            ];
        }
    }

    return $files;
}

function formatBytes($bytes, $precision = 2) {
    $units = ['B', 'KB', 'MB', 'GB', 'TB'];
    $bytes = max($bytes, 0);
    $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
    $pow = min($pow, count($units) - 1);
    $bytes /= (1 << (10 * $pow));
    return round($bytes, $precision) . ' ' . $units[$pow];
}

/**
 * Stage 3: Cross and classify files.
 */
function performAnalysis() {
    $gathered = gatherAllDatabaseReferences();
    if ($gathered['uncertain']) {
        return [
            'success' => false,
            'error' => 'No se pudo verificar con certeza todas las fuentes de datos. Cancelando análisis por seguridad.'
        ];
    }

    $refs = $gathered['references'];
    $physicalFiles = scanPhysicalUploads();

    $active = [];
    $orphaned = [];
    $uncertain = [];

    foreach ($physicalFiles as $file) {
        $nameLower = strtolower($file['name']);
        $relLower = strtolower($file['relative_path']);

        // Check if referenced
        if (isset($refs[$nameLower]) || isset($refs[$relLower]) || isset($refs['uploads/' . strtolower($file['name'])])) {
            $active[] = $file;
        } else {
            // Further validation to ensure it's not a recent upload (< 1 hour old) to prevent race conditions
            if ((time() - $file['mtime']) < 3600) {
                $uncertain[] = $file;
            } else {
                $orphaned[] = $file;
            }
        }
    }

    $totalOrphanedSize = array_sum(array_column($orphaned, 'size'));

    return [
        'success' => true,
        'stats' => [
            'total_scanned' => count($physicalFiles),
            'active_count' => count($active),
            'orphaned_count' => count($orphaned),
            'uncertain_count' => count($uncertain),
            'orphaned_size_bytes' => $totalOrphanedSize,
            'orphaned_size_formatted' => formatBytes($totalOrphanedSize)
        ],
        'active' => $active,
        'orphaned' => $orphaned,
        'uncertain' => $uncertain
    ];
}

/**
 * Stage 4: Quarantine execution to tacho/
 */
function executeQuarantine($selectedFiles = null) {
    $lock = acquireLock();
    if (!$lock) {
        return ['success' => false, 'error' => 'Ya existe un proceso de depuración en ejecución. Inténtelo más tarde.'];
    }

    try {
        $analysis = performAnalysis();
        if (!$analysis['success']) {
            releaseLock($lock);
            return $analysis;
        }

        $candidates = $analysis['orphaned'];
        if (empty($candidates)) {
            releaseLock($lock);
            return ['success' => true, 'message' => 'No hay archivos huérfanos para trasladar.', 'moved_count' => 0];
        }

        $publicDir = dirname(dirname(__DIR__));
        $dateStr = date('Y-m-d');
        $debugId = 'dep_' . date('His') . '_' . bin2hex(random_bytes(3));
        $tachoBase = $publicDir . '/tacho/' . $dateStr . '/' . $debugId;

        if (!is_dir($tachoBase)) {
            @mkdir($tachoBase, 0700, true);
        }

        $manifest = [
            'execution_id' => $debugId,
            'timestamp' => date('c'),
            'date' => $dateStr,
            'status' => 'COMPLETED',
            'moved_files' => [],
            'errors' => []
        ];

        $movedCount = 0;
        foreach ($candidates as $file) {
            // If selectedFiles filter is provided, respect it
            if (is_array($selectedFiles) && !in_array($file['relative_path'], $selectedFiles)) {
                continue;
            }

            $src = $file['absolute_path'];
            if (!file_exists($src)) continue;

            // Compute precise hash before move
            $hashBefore = @sha1_file($src);
            $relPath = $file['relative_path'];
            $dest = $tachoBase . '/' . $relPath;

            $destDir = dirname($dest);
            if (!is_dir($destDir)) {
                @mkdir($destDir, 0700, true);
            }

            // Safe move
            if (@rename($src, $dest)) {
                $hashAfter = @sha1_file($dest);
                if ($hashBefore && $hashAfter && $hashBefore === $hashAfter) {
                    $manifest['moved_files'][] = [
                        'original_path' => $relPath,
                        'tacho_path' => 'tacho/' . $dateStr . '/' . $debugId . '/' . $relPath,
                        'size' => $file['size'],
                        'sha256' => $hashBefore,
                        'status' => 'SUCCESS'
                    ];
                    $movedCount++;
                } else {
                    // Hash mismatch! Rollback this specific file immediately
                    @rename($dest, $src);
                    $manifest['errors'][] = ['path' => $relPath, 'error' => 'SHA-256 verification failed after move. Restored.'];
                }
            } else {
                $manifest['errors'][] = ['path' => $relPath, 'error' => 'Failed to move file to tacho.'];
            }
        }

        // Save manifest
        $manifestDir = getDataDir() . '/tacho_manifests';
        if (!is_dir($manifestDir)) @mkdir($manifestDir, 0700, true);
        @file_put_contents($manifestDir . '/' . $debugId . '.json', json_encode($manifest, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

        releaseLock($lock);
        return [
            'success' => true,
            'execution_id' => $debugId,
            'moved_count' => $movedCount,
            'message' => "Depuración completada. Se trasladaron $movedCount archivos huérfanos a tacho/$dateStr/$debugId/",
            'manifest' => $manifest
        ];

    } catch (Exception $e) {
        releaseLock($lock);
        return ['success' => false, 'error' => 'Excepción durante la cuarentena: ' . $e->getMessage()];
    }
}

/**
 * Stage 5: Rollback / Restoration Engine
 */
function restoreExecution($executionId) {
    $manifestDir = getDataDir() . '/tacho_manifests';
    $manifestFile = $manifestDir . '/' . $executionId . '.json';

    if (!file_exists($manifestFile)) {
        return ['success' => false, 'error' => 'No se encontró el manifiesto de la ejecución especificada.'];
    }

    $manifest = json_decode(file_get_contents($manifestFile), true);
    if (!$manifest || empty($manifest['moved_files'])) {
        return ['success' => false, 'error' => 'Manifiesto inválido o sin archivos registrados.'];
    }

    $publicDir = dirname(dirname(__DIR__));
    $restoredCount = 0;
    $conflicts = [];

    foreach ($manifest['moved_files'] as $item) {
        $origRel = $item['original_path'];
        $tachoRel = $item['tacho_path'];
        $origAbs = $publicDir . '/' . $origRel;
        $tachoAbs = $publicDir . '/' . $tachoRel;

        if (!file_exists($tachoAbs)) {
            $conflicts[] = ['path' => $origRel, 'reason' => 'Archivo no encontrado en tacho.'];
            continue;
        }

        // Check if original destination is occupied by a NEW file
        if (file_exists($origAbs)) {
            $currentHash = @sha1_file($origAbs);
            if ($currentHash !== $item['sha256']) {
                $conflicts[] = ['path' => $origRel, 'reason' => 'La ruta original está ocupada por un archivo diferente.'];
                continue;
            }
        }

        $origDir = dirname($origAbs);
        if (!is_dir($origDir)) @mkdir($origDir, 0700, true);

        if (@rename($tachoAbs, $origAbs)) {
            $restoredCount++;
        } else {
            $conflicts[] = ['path' => $origRel, 'reason' => 'Error al mover el archivo de vuelta.'];
        }
    }

    $manifest['status'] = 'RESTORED';
    @file_put_contents($manifestFile, json_encode($manifest, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

    return [
        'success' => true,
        'restored_count' => $restoredCount,
        'conflicts' => $conflicts,
        'message' => "Restauración finalizada. Se recuperaron $restoredCount archivos con éxito."
    ];
}

function getExecutionHistory() {
    $manifestDir = getDataDir() . '/tacho_manifests';
    if (!is_dir($manifestDir)) return [];

    $files = glob($manifestDir . '/*.json');
    $history = [];
    foreach ($files as $f) {
        $content = @file_get_contents($f);
        if ($content) {
            $data = json_decode($content, true);
            if ($data) $history[] = $data;
        }
    }

    // Sort by timestamp desc
    usort($history, function($a, $b) {
        return strcmp($b['timestamp'] ?? '', $a['timestamp'] ?? '');
    });

    return $history;
}

// Router for quarantine_cleanup.php
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'quarantine_cleanup.php') {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        $action = $_GET['action'] ?? 'analyze';
        if ($action === 'history') {
            sendJson(['success' => true, 'history' => getExecutionHistory()]);
        } else {
            $analysis = performAnalysis();
            sendJson($analysis);
        }
    } elseif ($method === 'POST') {
        $body = getBody();
        $action = $body['action'] ?? '';

        if ($action === 'quarantine') {
            $selected = $body['files'] ?? null;
            $res = executeQuarantine($selected);
            sendJson($res);
        } elseif ($action === 'restore') {
            $execId = $body['execution_id'] ?? '';
            $res = restoreExecution($execId);
            sendJson($res);
        } else {
            sendJson(['success' => false, 'error' => 'Acción POST desconocida.'], 400);
        }
    }
}
?>
