<?php
/**
 * CASANOVIA | Directorio de Proveedores — Subida Segura de Imágenes Físicas
 * No almacena Base64 en la base de datos. Guarda archivos en /uploads/providers/.
 */

require_once __DIR__ . '/providers_db.php';

pd_cors_headers();
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if (strtoupper($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    pd_send_json(['success' => false, 'error' => 'Método no permitido.'], 405);
}

pd_require_csrf_on_cookie_mutation();
$pdo = pd_get_db();
$sess = pd_current_session($pdo);
if (!$sess) {
    pd_send_json(['success' => false, 'error' => 'Autenticación requerida para subir imágenes.'], 401);
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    pd_send_json(['success' => false, 'error' => 'No se recibió una imagen válida.'], 400);
}

$file = $_FILES['file'];
$maxBytes = 5 * 1024 * 1024; // 5 MB
if ((int)$file['size'] <= 0 || (int)$file['size'] > $maxBytes) {
    pd_send_json(['success' => false, 'error' => 'La imagen debe pesar máximo 5 MB.'], 400);
}

$ext = strtolower(pathinfo((string)$file['name'], PATHINFO_EXTENSION));
$allowedExt = ['jpg', 'jpeg', 'png', 'webp'];
if (!in_array($ext, $allowedExt, true)) {
    pd_send_json(['success' => false, 'error' => 'Formato no permitido. Usa JPG, PNG o WebP.'], 400);
}

$imageInfo = @getimagesize($file['tmp_name']);
if ($imageInfo === false || !in_array($imageInfo['mime'] ?? '', ['image/jpeg', 'image/png', 'image/webp'], true)) {
    pd_send_json(['success' => false, 'error' => 'El archivo no corresponde a una imagen válida (JPG, PNG o WebP).'], 400);
}

$mimeToExt = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
];
$safeExt = $mimeToExt[$imageInfo['mime']];
$uniqueName = 'prov_' . bin2hex(random_bytes(12)) . '.' . $safeExt;
$uploadDir = pd_get_uploads_dir();
$targetPath = rtrim($uploadDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . $uniqueName;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    pd_send_json(['success' => false, 'error' => 'No se pudo guardar la imagen en el servidor.'], 500);
}
@chmod($targetPath, 0644);

$publicUrl = '/uploads/providers/' . $uniqueName;
pd_send_json([
    'success' => true,
    'url' => $publicUrl,
    'fileName' => $uniqueName,
    'size' => (int)$file['size'],
]);
