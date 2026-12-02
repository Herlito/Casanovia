<?php
/**
 * Casanovia Backend - Subida y almacenamiento de imágenes en tu propio servidor
 * Dominio: casanovia.pe
 */

@ini_set('upload_max_filesize', '64M');
@ini_set('post_max_size', '64M');
@ini_set('memory_limit', '256M');

require_once __DIR__ . '/db.php';

// Definir alias de compatibilidad
if (!function_exists('sendResponse')) {
    function sendResponse($data, $code = 200) {
        sendJson($data, $code);
    }
}
if (!function_exists('getJsonInput')) {
    function getJsonInput() {
        return getBody();
    }
}

// Directorio físico fijo en public_html
$uploadDir = $_SERVER['DOCUMENT_ROOT'] . '/uploads/';
if (!is_dir($uploadDir)) @mkdir($uploadDir, 0755, true);

$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || ($_SERVER['SERVER_PORT'] ?? 80) == 443) ? "https://" : "http://";
$domainName = $_SERVER['HTTP_HOST'] ?: 'casanovia.pe';
if ($domainName === 'localhost' || strpos($domainName, '127.0.0.1') !== false || strpos($domainName, '3000') !== false) {
    $domainName = 'casanovia.pe';
    $protocol = 'https://';
}
$baseUrl = $protocol . $domainName . '/uploads/';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // 1. Manejo de archivo multipart estándar
    if (isset($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
        $file = $_FILES['file'];
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'ico', 'pdf', 'mp3', 'wav', 'ogg', 'm4a', 'mp4', 'aac'];

        if (!in_array($ext, $allowedExtensions)) {
            sendJson(['success' => false, 'error' => 'Formato de archivo no permitido.'], 400);
        }

        $eventSlug = $_POST['event_slug'] ?? $_POST['canonical_slug'] ?? $_POST['slug'] ?? '';
        if (!empty($eventSlug)) {
            $cleanSlug = preg_replace('/[^a-z0-9\-]/i', '', strtolower($eventSlug));
            $uniqueName = $cleanSlug . '.' . ($ext === 'jpeg' ? 'jpg' : $ext);
        } else {
            $uniqueName = 'img_' . uniqid() . '_' . bin2hex(random_bytes(4)) . '.' . ($ext === 'jpeg' ? 'jpg' : $ext);
        }
        $targetPath = rtrim($uploadDir, '/') . '/' . $uniqueName;

        if (move_uploaded_file($file['tmp_name'], $targetPath)) {
            @chmod($targetPath, 0644);
            $fileUrl = $baseUrl . $uniqueName;
            
            // Registrar en tabla uploaded_files si existe
            try {
                $db = getDB();
                $stmt = $db->prepare("INSERT INTO uploaded_files (id, file_name, file_path, file_url, mime_type, size_bytes) VALUES (?, ?, ?, ?, ?, ?)");
                $stmt->execute([
                    uniqid('file_'),
                    $file['name'],
                    $targetPath,
                    $fileUrl,
                    $file['type'],
                    $file['size']
                ]);
            } catch (Exception $e) {}

            sendJson([
                'success' => true,
                'url' => $fileUrl,
                'file_url' => $fileUrl,
                'fileName' => $uniqueName,
                'originalName' => $file['name'],
                'size' => $file['size']
            ]);
        } else {
            sendJson(['success' => false, 'error' => 'Error al guardar el archivo en el servidor.'], 500);
        }
    }

    // 2. Manejo de Base64 Data URL
    $input = getBody();
    if (!empty($input['base64'])) {
        $data = $input['base64'];
        if (preg_match('/^data:image\/(\w+);base64,/', $data, $type)) {
            $data = substr($data, strpos($data, ',') + 1);
            $type = strtolower($type[1]);
            $decoded = base64_decode($data);

            if ($decoded === false) {
                sendJson(['success' => false, 'error' => 'Base64 inválido.'], 400);
            }

            $uniqueName = 'img_' . uniqid() . '.' . ($type === 'jpeg' ? 'jpg' : $type);
            $targetPath = rtrim($uploadDir, '/') . '/' . $uniqueName;

            if (@file_put_contents($targetPath, $decoded)) {
                @chmod($targetPath, 0644);
                $fileUrl = $baseUrl . $uniqueName;
                sendJson([
                    'success' => true,
                    'url' => $fileUrl,
                    'file_url' => $fileUrl,
                    'fileName' => $uniqueName
                ]);
            } else {
                sendJson(['success' => false, 'error' => 'No se pudo escribir el archivo.'], 500);
            }
        }
    }

    sendJson(['success' => false, 'error' => 'No se recibió ningún archivo válido.'], 400);
}

// Listar imágenes subidas (GET)
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $files = [];
    if (is_dir($uploadDir)) {
        $scanned = scandir($uploadDir);
        foreach ($scanned as $f) {
            if ($f !== '.' && $f !== '..' && $f !== '.htaccess') {
                $files[] = [
                    'name' => $f,
                    'url' => $baseUrl . $f,
                    'uploadedAt' => filemtime(rtrim($uploadDir, '/') . '/' . $f)
                ];
            }
        }
    }
    sendJson(['success' => true, 'files' => $files]);
}

