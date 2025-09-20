<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

try {
    $stmt = $conn->query('SELECT * from polls');
    $polls = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $final = [];

    foreach ($polls as $poll) {
        $stmt = $conn->prepare('SELECT * from options WHERE poll_id = ? ORDER BY id ASC LIMIT 2');
        $stmt->execute([$poll['id']]);
        $options = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if (count($options) === 2)
            $final[] = [
                'id' => $poll['id'],
                'question' => $poll['question'],
                'start_date' => $poll['start_date'],
                'end_date' => $poll['end_date'],
                'option1_id' => $options[0]['id'],
                'option2_id' => $options[1]['id'],
                'option1' => $options[0]['text'],
                'option2' => $options[1]['text']
            ];
    }

    echo json_encode($final);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
