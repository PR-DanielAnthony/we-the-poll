<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';
require_once __DIR__ . '/config/functions.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? '';
$email = $data['email'] ?? '';

if (!$email) {
    echo json_encode(['success' => false, 'error' => 'Email is required']);
    exit;
}

// Generate a 6-digit code
$code = rand(100000, 999999);

try {
    $stmt = $conn->prepare('INSERT INTO email_verification_codes (user_id, email, code, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE))');
    $stmt->execute([$id, $email, $code]);

    if (sendCodeEmail($email, $code))
        echo json_encode(['success' => true]);
    else
        echo json_encode(['success' => false, 'error' => 'Failed to send email']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
