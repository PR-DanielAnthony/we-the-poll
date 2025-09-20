<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';
require_once __DIR__ . '/config/functions.php';

$data = json_decode(file_get_contents('php://input'), true);
$email = $data['email'] ?? null;

if ($email === '') {
    echo json_encode(['success' => false, 'error' => 'Missing email']);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        $token = generateToken();
        $expires = date('Y-m-d H:i:s', strtotime('+1 hour'));
        $stmt = $conn->prepare('INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)');
        $stmt->execute([$user['id'], $token, $expires]);

        if (sendResetEmail($email, $user['username'], $token))
            echo json_encode(['success' => true, 'message' => 'Password reset link sent']);
        else
            echo json_encode(['success' => false, 'error' => 'Mail could not be sent']);
    } else
        echo json_encode(['success' => false, 'error' => 'No user with that email']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => '$e->getMessage()']);
}
