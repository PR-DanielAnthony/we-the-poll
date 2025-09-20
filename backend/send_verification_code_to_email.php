<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';
require_once __DIR__ . '/config/functions.php';

$data = json_decode(file_get_contents('php://input'), true);
$oldEmail = $data['oldEmail'] ?? '';
$newEmail = $data['newEmail'] ?? '';
$password = $data['password'] ?? '';

if (!$oldEmail || !$newEmail || !$password) {
    echo json_encode(['success' => false, 'error' => 'Missing required fields']);
    exit;
}

try {
    // Step 1: Find user by old email
    $stmt = $conn->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$oldEmail]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        echo json_encode(['success' => false, 'error' => 'User not found']);
        exit;
    }

    // Step 2: Verify password
    if (!password_verify($password, $user['password'])) {
        echo json_encode(['success' => false, 'error' => 'Incorrect password']);
        exit;
    }

    $userId = $user['id'];

    // Step 3: Remove any old pending codes for this user
    $stmt = $conn->prepare('DELETE FROM email_verification_codes WHERE user_id = ?');
    $stmt->execute([$userId]);

    // Step 4: Generate token
    $token = generateToken();

    // Step 5: Send verification mail to new email
    $username = $user['username'] ?? '';

    if (sendVerificationEmail2($newEmail, $username, $token)) {
        $stmt = $conn->prepare('UPDATE users SET verification_token = ? WHERE id = ?');
        $stmt->execute([$token, $userId]);
        echo json_encode(['success' => true, 'email' => $newEmail]);
    } else
        echo json_encode(['success' => false, 'error' => 'Failed to send verification email']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
