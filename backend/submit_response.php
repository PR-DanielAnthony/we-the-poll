<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

$data = json_decode(file_get_contents('php://input'), true);

$poll_id = $data['poll_id']   ?? null;
$option_id = $data['option_id'] ?? null;
$user_id = $data['user_id']   ?? null;
$type = strtolower($data['type'] ?? null);

if (!$poll_id || !$option_id || !$user_id || !$type) {
    echo json_encode(['success' => false, 'error' => 'Missing or malformed JSON input']);
    exit;
}

// Map type to the correct table
$tableMap = ['vote' => 'votes', 'prediction' => 'predictions'];

if (!isset($tableMap[$type])) {
    echo json_encode(['success' => false, 'error' => 'Invalid type: must be vote or prediction']);
    exit;
}

$table = $tableMap[$type];

try {
    // Check if user exists
    $stmt = $conn->prepare('SELECT 1 FROM users WHERE id = ?');
    $stmt->execute([$user_id]);
    $userExists = $stmt->fetch();

    if (!$userExists) {
        echo json_encode(['success' => false, 'error' => 'Invalid user: User does not exist']);
        exit;
    }

    // Check if option belongs to poll
    $stmt = $conn->prepare('SELECT 1 FROM options WHERE id = ? AND poll_id = ?');
    $stmt->execute([$option_id, $poll_id]);
    $validOption = $stmt->fetch();

    if (!$validOption) {
        echo json_encode(['success' => false, 'error' => 'Invalid option: Option does not belong to the specified poll']);
        exit;
    }

    // Check if already exists
    $stmt = $conn->prepare("SELECT 1 FROM $table WHERE poll_id = ? AND option_id = ? AND user_id = ?");
    $stmt->execute([$poll_id, $option_id, $user_id]);
    $alreadyExists = $stmt->fetch();

    if ($alreadyExists) {
        echo json_encode(['success' => false, 'error' => "You already submitted a $type for this poll."]);
        exit;
    }

    // Insert into the correct table
    $stmt = $conn->prepare("INSERT INTO $table (poll_id, option_id, user_id) VALUES (?, ?, ?)");
    $stmt->execute([$poll_id, $option_id, $user_id]);
    $inserted = $stmt->rowCount();

    echo json_encode([
        'success'  => true,
        'inserted' => $inserted === 1,
        'message'  => $inserted === 1
            ? ucfirst($type) . ' submitted successfully.'
            : "You already submitted a $type for this poll."
    ]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => 'Database error', 'details' => $e->getMessage()]);
}
