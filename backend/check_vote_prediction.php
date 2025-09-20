<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$poll_id = $data['poll_id'] ?? null;
$user_id = $data['user_id'] ?? null;

if (!$poll_id || !$user_id) {
    echo json_encode(['error' => 'Missing poll or user ID']);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT COUNT(*) FROM votes WHERE poll_id = ? AND user_id = ?');
    $stmt->execute([$poll_id, $user_id]);
    $hasVoted = $stmt->fetchColumn() > 0;

    $stmt = $conn->prepare("SELECT * FROM predictions WHERE poll_id = ? AND user_id = ? LIMIT 1");
    $stmt->execute([$poll_id, $user_id]);
    $prediction = $stmt->fetchColumn();

    echo json_encode(['hasVoted' => $hasVoted, 'hasPredicted' => $prediction !== false, 'prediction' => $prediction ?: null]);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
