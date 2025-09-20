<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';
require_once __DIR__ . '/config/functions.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? '';
$email = $data['email'] ?? '';
$code = $data['code'] ?? '';

if (!$id || !$email || !$code) {
    echo json_encode(["success" => false, "error" => "ID, email, and code are required"]);
    exit;
}

try {
    $stmt = $conn->prepare("SELECT * FROM email_verification_codes WHERE user_id = ? AND email = ? AND code = ? AND expires_at > NOW() ORDER BY id DESC LIMIT 1");
    $stmt->execute([$id, $email, $code]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($row) {
        $stmt = $conn->prepare("DELETE FROM email_verification_codes WHERE id = ?");
        $stmt->execute([$row['id']]);
        echo json_encode(["success" => true]);
    } else
        echo json_encode(["success" => false, "error" => "Invalid or expired code"]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "error" => $e->getMessage()]);
}
