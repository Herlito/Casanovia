<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

if (!isset($_FILES['file'])) {
    echo json_encode(['success' => false, 'message' => 'No file uploaded']);
    exit;
}

$uploadDir = __DIR__ . '/uploads/';
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$filename = preg_replace('/[^a-zA-Z0-9\._-]/', '_', basename($_FILES['file']['name']));
$uploadFile = $uploadDir . $filename;

if (move_uploaded_file($_FILES['file']['tmp_name'], $uploadFile)) {
    echo json_encode(['success' => true, 'url' => '/uploads/' . $filename]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to move uploaded file. Check permissions on uploads folder.']);
}
?>
