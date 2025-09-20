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
    $stmt = $conn->prepare('SELECT * from polls WHERE id = ?');
    $stmt->execute([$id]);
    $poll = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$poll) {
        echo json_encode(['error' => 'Poll not found']);
        exit;
    }

    $stmt = $conn->prepare('SELECT * FROM options WHERE poll_id = ? ORDER BY id ASC LIMIT 2');
    $stmt->execute([$id]);
    $options = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if (count($options) === 2)
        echo json_encode([
            'id'     => $poll['id'],
            'question'    => $poll['question'],
            'end_date'    => $poll['end_date'],
            'option1_id'  => $options[0]['id'],
            'option2_id'  => $options[1]['id'],
            'option1'     => $options[0]['text'],
            'option2'     => $options[1]['text']
        ]);
    else
        echo json_encode(['error' => 'Not enough options']);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
