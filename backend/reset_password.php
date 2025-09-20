<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$token = $data['token'] ?? '';
$new_password = $data['password'] ?? '';

if (!$token || !$new_password) {
    echo json_encode(['success' => false, 'error' => 'Token and password are required.']);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT user_id, expires_at FROM password_resets WHERE token = ?');
    $stmt->execute([$token]);
    $reset = $stmt->fetch();

    if (!$reset) {
        echo json_encode(['success' => false, 'error' => 'Invalid token.']);
        exit;
    }

    if (strtotime($reset['expires_at']) < time()) {
        echo json_encode(['success' => false, 'error' => 'Token expired.']);
        exit;
    }

    $hashed = password_hash($new_password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare('UPDATE users SET password = ? WHERE id = ?');
    $stmt->execute([$hashed, $reset['user_id']]);

    $conn->prepare('DELETE FROM password_resets WHERE token = ?')->execute([$token]);
    echo json_encode(['success' => true, 'message' => 'Password successfully reset.']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
