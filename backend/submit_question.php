<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = trim($data['id']);
$question = trim($data['question']);
$option_1 = trim($data['option_1']);
$option_2 = trim($data['option_2']);

if ($question === "" || $option_1 === "" || $option_2 === "") {
    echo json_encode(['success' => false, 'error' => 'Question and options cannot be empty']);
    exit;
}

try {
    $stmt = $conn->prepare("SELECT 1 FROM users WHERE id = ?");
    $stmt->execute([$id]);

    if (!$stmt->fetch()) {
        echo json_encode(['success' => false, 'error' => 'Invalid user: User does not exist']);
        exit;
    }

    // Check if last submission was within 24 hours
    $stmt = $conn->prepare("SELECT submitted_at FROM user_questions WHERE user_id = ? ORDER BY submitted_at DESC LIMIT 1");
    $stmt->execute([$id]);
    $lastSubmission = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($lastSubmission) {
        $lastTime = strtotime($lastSubmission['submitted_at']);
        $now = time();
        $hoursSince = ($now - $lastTime) / 3600;

        if ($hoursSince < 24) {
            echo json_encode(['success' => false, 'error' => 'You can only submit a question once every 24 hours', 'hoursRemaining' => round(24 - $hoursSince, 2)]);
            exit;
        }
    }

    $stmt = $conn->prepare("INSERT INTO user_questions (user_id, question, option_1, option_2) VALUES (?, ?, ?, ?)");
    $stmt->execute([$id, $question, $option_1, $option_2]);
    echo json_encode(['success' => true, 'message' => 'Question submitted successfully.']);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
