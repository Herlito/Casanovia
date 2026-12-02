<?php
/**
 * Hosting Analysis API for Casanovia
 * 
 * Provides a detailed breakdown of disk usage and identifies
 * files that can be safely deleted to free up space.
 */

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/sync_events.php';

function getDirSize($dir) {
    if (!is_dir($dir)) return 0;
    $size = 0;
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS)) as $file) {
        $size += $file->getSize();
    }
    return $size;
}

function formatBytes($bytes, $precision = 2) {
    $units = ['B', 'KB', 'MB', 'GB', 'TB'];
    $bytes = max($bytes, 0);
    $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
    $pow = min($pow, count($units) - 1);
    $bytes /= (1 << (10 * $pow));
    return round($bytes, $precision) . ' ' . $units[$pow];
}

function analyzeHosting() {
    $pdo = getDB();
    $dataDir = getDataDir();
    $publicDir = dirname(dirname(__DIR__)); // Root of public_html usually
    $assetsDir = $publicDir . '/assets';
    $fontsDir = $publicDir . '/fonts';
    
    $analysis = [
        'success' => true,
        'summary' => [
            'totalSize' => 0,
            'totalSizeFormatted' => '0 B',
            'breakdown' => []
        ],
        'cleanupCandidates' => [
            'development' => [
                'title' => 'Archivos de Desarrollo (AI Studio)',
                'description' => 'Imágenes de referencia y capturas enviadas durante el diseño.',
                'files' => [],
                'totalSize' => 0,
                'totalSizeFormatted' => '0 B'
            ],
            'archives' => [
                'title' => 'Instaladores y Respaldos',
                'description' => 'Archivos comprimidos (.zip, .tar.gz, .sql) antiguos.',
                'files' => [],
                'totalSize' => 0,
                'totalSizeFormatted' => '0 B'
            ],
            'residuals' => [
                'title' => 'Eventos Huérfanos (JSON)',
                'description' => 'Registros de eventos que ya no están en la base de datos principal.',
                'files' => [],
                'totalSize' => 0,
                'totalSizeFormatted' => '0 B'
            ],
            'orphaned_uploads' => [
                'title' => 'Fotos Huérfanas (/uploads/)',
                'description' => 'Imágenes que no están siendo usadas en ninguna invitación ni configuración.',
                'files' => [],
                'totalSize' => 0,
                'totalSizeFormatted' => '0 B'
            ],
            'old_assets' => [
                'title' => 'Bundles Antiguos (/assets/)',
                'description' => 'Archivos JS/CSS de versiones anteriores de la web.',
                'files' => [],
                'totalSize' => 0,
                'totalSizeFormatted' => '0 B'
            ]
        ]
    ];

    // 1. Dir Sizes
    $dirsToMeasure = [
        ['path' => $assetsDir, 'label' => '/assets/ (Frontend)', 'icon' => 'layers'],
        ['path' => $dataDir, 'label' => '/api/data/ (DB & JSONs)', 'icon' => 'database'],
        ['path' => $fontsDir, 'label' => '/fonts/ (Tipografías)', 'icon' => 'type'],
        ['path' => $publicDir . '/uploads', 'label' => '/uploads/ (Fotos)', 'icon' => 'image'],
    ];

    foreach ($dirsToMeasure as $d) {
        $size = getDirSize($d['path']);
        $analysis['summary']['totalSize'] += $size;
        $analysis['summary']['breakdown'][] = [
            'label' => $d['label'],
            'size' => $size,
            'formatted' => formatBytes($size),
            'icon' => $d['icon']
        ];
    }

    // 2. Scan AI Studio Assets
    $aiStudioDir = $assetsDir . '/aistudio';
    if (is_dir($aiStudioDir)) {
        $files = glob($aiStudioDir . '/*');
        foreach ($files as $f) {
            $fSize = filesize($f);
            $analysis['cleanupCandidates']['development']['totalSize'] += $fSize;
            $analysis['cleanupCandidates']['development']['files'][] = [
                'name' => 'assets/aistudio/' . basename($f),
                'size' => $fSize,
                'formatted' => formatBytes($fSize)
            ];
        }
    }
    $analysis['cleanupCandidates']['development']['totalSizeFormatted'] = formatBytes($analysis['cleanupCandidates']['development']['totalSize']);

    // 3. Scan Archives in Root and Public
    $archivePatterns = [
        $publicDir . '/*.{zip,tar,gz,tgz,rar,sql,bak,old,log}',
        $publicDir . '/../*.{zip,tar,gz,tgz,rar,sql,bak,old,log}'
    ];
    foreach ($archivePatterns as $pattern) {
        $files = glob($pattern, GLOB_BRACE);
        if ($files) {
            foreach ($files as $f) {
                $fSize = filesize($f);
                $analysis['cleanupCandidates']['archives']['totalSize'] += $fSize;
                $analysis['cleanupCandidates']['archives']['files'][] = [
                    'name' => basename($f),
                    'size' => $fSize,
                    'formatted' => formatBytes($fSize),
                    'path' => $f
                ];
            }
        }
    }
    $analysis['cleanupCandidates']['archives']['totalSizeFormatted'] = formatBytes($analysis['cleanupCandidates']['archives']['totalSize']);

    // 4. Residual Files & Upload References Detection
    $activeSlugs = [];
    $usedUploadFiles = [];
    
    try {
        $stmt = $pdo->query("SELECT id, slug FROM weddings");
        while ($r = $stmt->fetch()) {
            if ($r['id']) $activeSlugs[] = strtolower($r['id']);
            if ($r['slug']) $activeSlugs[] = strtolower($r['slug']);
        }
    } catch (Exception $e) {}
    $activeSlugs = array_unique($activeSlugs);

    $allJsonFiles = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dataDir, FilesystemIterator::SKIP_DOTS));
    foreach ($allJsonFiles as $file) {
        if ($file->getExtension() === 'json') {
            $content = @file_get_contents($file->getPathname());
            if ($content) {
                // Find all upload references using regex
                if (preg_match_all('/uploads\/([a-zA-Z0-9._-]+)/', $content, $matches)) {
                    foreach ($matches[1] as $match) {
                        $usedUploadFiles[$match] = true;
                    }
                }
                
                // Identify orphaned JSONs (Residuals)
                $bName = $file->getFilename();
                $slug = strtolower(basename($bName, '.json'));
                $path = $file->getPathname();
                
                if (strpos($path, 'weddings') !== false || strpos($path, 'published') !== false) {
                    if (!in_array($slug, $activeSlugs) && $bName !== 'index.html') {
                        $fSize = $file->getSize();
                        $analysis['cleanupCandidates']['residuals']['totalSize'] += $fSize;
                        $analysis['cleanupCandidates']['residuals']['files'][] = [
                            'name' => str_replace($publicDir . '/', '', $path),
                            'size' => $fSize,
                            'formatted' => formatBytes($fSize)
                        ];
                    }
                }
            }
        }
    }
    $analysis['cleanupCandidates']['residuals']['totalSizeFormatted'] = formatBytes($analysis['cleanupCandidates']['residuals']['totalSize']);

    // 5. Scan /uploads/ for Orhpaned Files
    $uploadsDir = $publicDir . '/uploads';
    if (is_dir($uploadsDir)) {
        $files = scandir($uploadsDir);
        foreach ($files as $f) {
            if ($f === '.' || $f === '..' || $f === '.htaccess' || $f === 'index.html') continue;
            if (!isset($usedUploadFiles[$f])) {
                $fPath = $uploadsDir . '/' . $f;
                if (is_file($fPath)) {
                    $fSize = filesize($fPath);
                    $analysis['cleanupCandidates']['orphaned_uploads']['totalSize'] += $fSize;
                    $analysis['cleanupCandidates']['orphaned_uploads']['files'][] = [
                        'name' => 'uploads/' . $f,
                        'size' => $fSize,
                        'formatted' => formatBytes($fSize)
                    ];
                }
            }
        }
    }
    $analysis['cleanupCandidates']['orphaned_uploads']['totalSizeFormatted'] = formatBytes($analysis['cleanupCandidates']['orphaned_uploads']['totalSize']);

    // 6. Scan /assets/ for Old Bundles
    $indexContent = @file_get_contents($publicDir . '/index.html');
    $currentAssets = [];
    if ($indexContent) {
        if (preg_match_all('/assets\/([a-zA-Z0-9._-]+\.(js|css))/', $indexContent, $matches)) {
            foreach ($matches[1] as $match) {
                $currentAssets[$match] = true;
            }
        }
    }

    if (is_dir($assetsDir)) {
        $files = scandir($assetsDir);
        foreach ($files as $f) {
            if ($f === '.' || $f === '..' || is_dir($assetsDir . '/' . $f)) continue;
            // Only target files with hashes like name-XXXX.js
            if (preg_match('/-[a-zA-Z0-9]{8,}\.(js|css)$/', $f)) {
                if (!isset($currentAssets[$f])) {
                    $fPath = $assetsDir . '/' . $f;
                    $fSize = filesize($fPath);
                    $analysis['cleanupCandidates']['old_assets']['totalSize'] += $fSize;
                    $analysis['cleanupCandidates']['old_assets']['files'][] = [
                        'name' => 'assets/' . $f,
                        'size' => $fSize,
                        'formatted' => formatBytes($fSize)
                    ];
                }
            }
        }
    }
    $analysis['cleanupCandidates']['old_assets']['totalSizeFormatted'] = formatBytes($analysis['cleanupCandidates']['old_assets']['totalSize']);

    $analysis['summary']['totalSizeFormatted'] = formatBytes($analysis['summary']['totalSize']);

    return $analysis;
}

function executeCleanup($files) {
    if (!is_array($files)) return ['success' => false, 'message' => 'Lista de archivos inválida.'];
    
    $publicDir = dirname(dirname(__DIR__));
    $deletedCount = 0;
    $errors = [];
    
    foreach ($files as $f) {
        // Basic security: strip parent directory attempts
        $cleanName = str_replace(['..', '\\'], '', $f);
        $fullPath = $publicDir . '/' . $cleanName;
        
        if (file_exists($fullPath) && is_file($fullPath)) {
            // Restriction: Only delete specific candidate types
            $isArchive = preg_match('/\.(zip|tar|gz|tgz|rar|sql|log|old|bak)$/i', $cleanName);
            $isAiStudio = (stripos($cleanName, 'assets/aistudio/') !== false || stripos($cleanName, 'aistudio/') !== false);
            $isResidual = (stripos($cleanName, 'api/data/') !== false || stripos($cleanName, 'public_html/api/data/') !== false) && strpos($cleanName, '.json') !== false;
            $isUpload = (strpos($cleanName, 'uploads/') === 0);
            $isAsset = (strpos($cleanName, 'assets/') === 0);

            if ($isArchive || $isAiStudio || $isResidual || $isUpload || $isAsset) {
                // If the name starts with public_html/ but we are already in public_html, strip it
                if (strpos($cleanName, 'public_html/') === 0) {
                    $stripped = substr($cleanName, 12);
                    $fullPath = $publicDir . '/' . $stripped;
                }

                // Double check it's not a critical system file
                $baseName = basename($fullPath);
                if ($baseName === 'index.html' || $baseName === '.htaccess' || $baseName === 'index.php') {
                    continue;
                }

                if (@unlink($fullPath)) {
                    $deletedCount++;
                } else {
                    $errors[] = "No se pudo eliminar: $cleanName";
                }
            }
        }
    }
    
    return [
        'success' => true,
        'deletedCount' => $deletedCount,
        'errors' => $errors,
        'message' => $deletedCount > 0 
            ? "Limpieza completada. Se eliminaron $deletedCount archivos."
            : "No se eliminó ningún archivo. Es posible que ya no existan."
    ];
}

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'hosting_analysis.php') {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    
    if ($method === 'POST') {
        $body = getBody();
        $action = $body['action'] ?? '';
        if ($action === 'cleanup') {
            $res = executeCleanup($body['files'] ?? []);
            sendJson($res);
        }
    } else {
        $res = analyzeHosting();
        sendJson($res);
    }
}
