<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';
require_once __DIR__ . '/config/functions.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? '';
$oldPassword = $data['oldPassword'] ?? '';
$newPassword = $data['newPassword'] ?? '';
$confirmPassword = $data['confirmPassword'] ?? '';

if (!$id || !$oldPassword || !$newPassword || !$confirmPassword) {
    echo json_encode(['success' => false, 'error' => 'Missing required fields']);
    exit;
}

try {
    // Step 1: Find user
    $stmt = $conn->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        echo json_encode(['success' => false, 'error' => 'User not found']);
        exit;
    }

    // Step 2: Verify old password
    if (!password_verify($oldPassword, $user['password'])) {
        echo json_encode(['success' => false, 'error' => 'Incorrect password']);
        exit;
    }

    // Step 3: Confirm new password match
    if ($newPassword !== $confirmPassword) {
        echo json_encode(['success' => false, 'error' => 'Passwords do not match']);
        exit;
    }

    // Step 4: Hash new password and update the password in DB
    if (sendConfirmationEmail($user['email'], $user['username'])) {
        $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
        $stmt = $conn->prepare('UPDATE users SET password = ? WHERE id = ?');
        $stmt->execute([$hashedPassword, $id]);
        echo json_encode(['success' => true, 'message' => 'Password updated successfully']);
    } else
        echo json_encode(['success' => true, 'error' => 'Unable to change password']);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
