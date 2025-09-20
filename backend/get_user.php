<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;

if (!$id) {
    echo json_encode(['error' => 'Missing ID']);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT * from users WHERE id = ?');
    $stmt->execute([$id]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        $stmt = $conn->prepare('SELECT COUNT(*) from votes WHERE user_id = ?');
        $stmt->execute([$id]);
        $votes = $stmt->fetchColumn();
        echo json_encode(['user' => $user, 'votes' => $votes]);
    } else
        echo json_encode(['error' => 'User not found']);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
