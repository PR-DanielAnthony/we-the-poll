<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'];

if (!$id) {
    echo json_encode(['success' => false, 'error' => 'Missing user_id']);
    exit;
}

// Optional fields
$username  = $data['username'] ?? null;
$gender    = $data['gender'] ?? null;
$birthday  = $data['birthday'] ?? null;
$country   = $data['country'] ?? null;
$language  = $data['language'] ?? null;

$fields = [];
$params = [];

if ($username !== null) {
    $fields[] = "username = ?";
    $params[] = $username;
}

if ($gender !== null) {
    $fields[] = "gender = ?";
    $params[] = $gender;
}

if ($birthday !== null) {
    $fields[] = "birthday = ?";
    $params[] = $birthday;
}

if ($country !== null) {
    $fields[] = "country = ?";
    $params[] = $country;
}

if ($language !== null) {
    $fields[] = "language = ?";
    $params[] = $language;
}

if (empty($fields)) {
    echo json_encode(value: ['success' => false, 'error' => 'No fields to update']);
    exit;
}

$params[] = $id;

try {
    $stmt = $conn->prepare('UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = ?');
    $stmt->execute($params);
    echo json_encode(['success' => true, 'message' => 'User updated successfully']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
