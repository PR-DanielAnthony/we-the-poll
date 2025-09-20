<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;

$totalPredictions = 0;
$correctPredictions = 0;

if (!$id) {
    echo json_encode(['error' => 'Missing ID']);
    exit;
}

try {
    $stmt = $conn->prepare('SELECT p.id AS prediction_id, p.poll_id, p.option_id AS predicted_option
    FROM predictions p
    JOIN polls po ON p.poll_id = po.id
    WHERE p.user_id = ? AND po.end_date < NOW()');
    $stmt->execute([$id]);
    $predictions = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $totalPredictions = count($predictions);

    // For each prediction, check if the predicted option is the most voted one
    foreach ($predictions as $prediction) {
        $poll_id = $prediction['poll_id'];
        $predicted_option = $prediction['predicted_option'];

        // Get the option with the most votes for this poll
        $stmt = $conn->prepare('SELECT option_id FROM votes WHERE poll_id = ?
        GROUP BY option_id ORDER BY COUNT(*) DESC LIMIT 1');
        $stmt->execute([$poll_id]);
        $mostVoted = $stmt->fetchColumn();

        if ($mostVoted == $predicted_option)
            $correctPredictions++;
    }

    echo json_encode(['total' => $totalPredictions, 'wins' => $correctPredictions]);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
