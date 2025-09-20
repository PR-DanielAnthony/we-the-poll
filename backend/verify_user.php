<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$token = $data['token'] ?? '';

if (empty($token)) {
    echo json_encode(['success' => false, 'error' => 'Invalid or missing verification token.']);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT id FROM users WHERE verification_token = ? LIMIT 1');
    $stmt->execute([$token]);

    if ($stmt->rowCount() > 0) {
        $update = $conn->prepare('UPDATE users SET verified = 1, verification_token = NULL WHERE verification_token = ?');
        $update->execute([$token]);
        echo json_encode(['success' => true, 'message' => 'Your account has been verified! You can now log in.']);
    } else
        echo json_encode(['success' => false, 'error' => 'Verification failed: token is invalid or already used.']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => 'Server error: ' . htmlspecialchars($e->getMessage())]);
}
