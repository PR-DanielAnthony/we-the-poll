<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? '';
$email = $data['email'] ?? '';
$username = $data['username'] ?? '';
$password = $data['password'] ?? '';

if (!$id || !$email || !$username || !$password) {
    echo json_encode(['success' => false, 'error' => 'Missing fields.']);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT * FROM users WHERE id = ? AND email = ? AND username = ?');
    $stmt->execute([$id, $email, $username]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        echo json_encode(['success' => false, 'error' => 'User not found.']);
        exit;
    }

    if (!password_verify($password, $user['password'])) {
        echo json_encode(['success' => false, 'error' => 'Invalid password.']);
        exit;
    }

    $tables = ['predictions', 'votes', 'password_resets', 'email_verification_codes', 'user_questions'];

    foreach ($tables as $table) {
        $stmt = $conn->prepare("DELETE FROM $table WHERE user_id = ?");
        $stmt->execute([$id]);
    }

    $stmt = $conn->prepare('DELETE FROM users WHERE id = ?');
    $stmt->execute([$id]);

    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
