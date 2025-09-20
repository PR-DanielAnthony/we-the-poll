<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email']);
$password = trim($data['password']);

if ($email === '' || $password === '') {
    echo json_encode(['success' => false, 'error' => 'Please fill in all fields.']);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        echo json_encode(['success' => false, 'error' => 'No user with that email']);
        exit;
    }

    if (!$user['verified']) {
        echo json_encode(['success' => false, 'error' => 'Please verify your email before logging in.']);
        exit;
    }

    if (password_verify($password, $user['password']))
        echo json_encode(['success' => true, 'id' => $user['id'], 'email' => $user['email']]);
    else
        echo json_encode(['success' => false, 'error' => 'Invalid email or password.']);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
