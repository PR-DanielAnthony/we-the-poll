<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$id = $_POST['id'] ?? null;
$targetDir = 'uploads/profile_pics/';

if (!file_exists($targetDir)) {
    mkdir($targetDir, 0777, true);
}

if (!isset($_FILES['profile_picture']) || !$id) {
    echo json_encode(['success' => false, 'error' => 'Missing file or user id']);
    exit;
}

$userId = intval($id);
$fileName = $userId . '_' . time() . '.jpg';
$targetFile = $targetDir . $fileName;

try {
    // Check if user already has a profile picture
    $stmt = $conn->prepare('SELECT profile_picture FROM users WHERE id = ?');
    $stmt->execute([$userId]);
    $oldPic = $stmt->fetchColumn();

    if ($oldPic && file_exists($oldPic))
        unlink($oldPic);

    // Move new file
    if (move_uploaded_file($_FILES['profile_picture']['tmp_name'], $targetFile)) {
        $stmt = $conn->prepare('UPDATE users SET profile_picture = ? WHERE id = ?');
        $stmt->execute([$targetFile, $userId]);
        echo json_encode(['success' => true, 'path' => $targetFile]);
    } else
        echo json_encode(['success' => false, 'error' => 'Failed to upload file']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
