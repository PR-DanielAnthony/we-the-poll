<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';
require_once __DIR__ . '/config/functions.php';

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email']);
$username = trim($data['username']);
$rawPassword = trim($data['password']);
$birthday = trim($data['birthday']);

if ($email === '' || $username === '' || $rawPassword === '' || $birthday === '') {
    echo json_encode(['success' => false, 'error' => 'Please fill in all fields.']);
    exit;
}

// check if email is correct format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'error' => 'Email is not formatted correctly']);
    exit;
}

$password = password_hash($rawPassword, PASSWORD_DEFAULT);

// Username validation
if (strlen($username) > 15) {
    echo json_encode(['success' => false, 'error' => 'Username must not exceed 15 characters.']);
    exit;
}

if (!preg_match('/^[a-zA-Z0-9_-]+$/', $username)) {
    echo json_encode(['success' => false, 'error' => 'Username can only contain letters, numbers, and underscores.']);
    exit;
}

// Password validation
if (strlen($password) < 8) {
    echo json_encode(['success' => false, 'error' => 'Password must contain at least 8 characters.']);
    exit;
}

try {
    $stmt = $conn->prepare('INSERT INTO USERS (email, username, password, birthday) VALUES (?, ?, ?, ?)');
    $stmt->execute([$email, $username, $password, $birthday]);
    $user_id = $conn->lastInsertId();

    $token = generateToken();
    $stmt = $conn->prepare('UPDATE users SET verification_token = ? WHERE id = ?');
    $stmt->execute([$token, $user_id]);

    if (sendVerificationEmail($email, $username, $token))
        echo json_encode(['success' => true, 'user_id' => $user_id]);
    else
        echo json_encode(['success' => false, 'error' => 'Failed to send email.']);
} catch (PDOException $e) {
    switch ($e->getCode()) {
        case 23000:
            echo json_encode(['success' => false, 'error' => 'Email or username already exists.']);
            break;
        default:
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
            break;
    }
    exit;
}
