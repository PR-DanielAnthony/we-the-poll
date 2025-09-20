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
    $stmt = $conn->prepare('SELECT COUNT(*) FROM votes WHERE poll_id = ?');
    $stmt->execute([$id]);
    $total = (int)$stmt->fetchColumn();

    $stmt = $conn->prepare('
        SELECT o.id AS option_id, o.text AS option_text, COUNT(v.id) AS count
        FROM options o
        LEFT JOIN votes v ON v.option_id = o.id AND v.poll_id = o.poll_id
        WHERE o.poll_id = ?
        GROUP BY o.id, o.text
    ');
    $stmt->execute([$id]);

    $results = ['options' => [], 'total' => ['count' => $total], 'winner' => null];
    $winner = ['id' => null, 'text' => null, 'count' => -1, 'percent' => 0];
    $counts = [];

    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $optionId = $row['option_id'];
        $optionText = $row['option_text'];
        $count = (int)$row['count'];
        $percent = $total > 0 ? round(($count / $total) * 100) : 0;

        $results['options'][$optionId] = ['text' => $optionText, 'count' => $count, 'percent' => $percent];
        $counts[] = $count;

        if ($count > $winner['count'])
            $winner = ['id' => $optionId, 'text' => $optionText, 'count' => $count, 'percent' => $percent];
    }

    // Check for draw (all counts equal and more than 0)
    if (!empty($counts) && count(array_unique($counts)) === 1)
        $results['winner'] = ['id' => null, 'text' => 'Draw', 'count' => null, 'percent' => null];
    else
        $results['winner'] = $winner;

    echo json_encode($results);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
