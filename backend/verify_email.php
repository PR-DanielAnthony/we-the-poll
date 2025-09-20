<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$token = $data['token'] ?? '';
$email = $data['email'] ?? '';

if (empty($token) || empty($email)) {
    echo json_encode(['success' => false, 'error' => 'Invalid or missing token or email.']);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT * FROM users WHERE verification_token = ?');
    $stmt->execute([$token]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        $stmt = $conn->prepare('SELECT id FROM users WHERE email = ? AND id != ?');
        $stmt->execute([$email, $user['id']]);
        $existing = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($existing) {
            echo json_encode(['success' => false, 'error' => 'This email is already in use.']);
            exit;
        }

        $stmt = $conn->prepare('UPDATE users SET email = ?, verification_token = NULL WHERE id = ?');
        $stmt->execute([$email, $user['id']]);
        echo json_encode(['success' => true, 'message' => 'Your email has been updated successfully!']);
    } else
        echo json_encode(['success' => false, 'error' => 'Verification failed: Token is invalid or already used.']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
