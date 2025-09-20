<?php
require_once __DIR__ . '/config/connect.php';
require_once __DIR__ . '/config/request.php';

// Load JSON file
$json = file_get_contents(__DIR__ . '/questions.json'); // adjust as needed
$data = json_decode($json, true);

if (!$data) {
    echo json_encode(['error' => 'Failed to load or parse questions.json']);
    exit;
}

$inserted = [];
$skipped = [];

foreach ($data as $item) {
    $question = trim($item['question']);
    $option1  = trim($item['option1']);
    $option2  = trim($item['option2']);

    // Check if the poll already exists (same question)
    $stmt = $conn->prepare('SELECT id FROM polls WHERE question = ? LIMIT 1');
    $stmt->execute([$question]);
    $existing = $stmt->fetchColumn();

    if ($existing) {
        $skipped[] = ['poll_id' => $existing, 'question' => $question];
        continue; // skip duplicates
    }

    // Set end date to 14 hours from now
    $end_date = (new DateTime())->modify('+14 hours')->format('Y-m-d H:i:s');

    $stmt = $conn->prepare('INSERT INTO polls (question, end_date) VALUES (?, ?)');
    $stmt->execute([$question, $end_date]);

    $poll_id = $conn->lastInsertId();

    $stmt = $conn->prepare('INSERT INTO options (poll_id, text) VALUES (?, ?)');
    $stmt->execute([$poll_id, $option1]);
    $stmt->execute([$poll_id, $option2]);

    $inserted[] = ['poll_id' => $poll_id, 'question' => $question, 'end_date' => $end_date];
}

echo json_encode([
    'status'   => 'success',
    'imported' => count($inserted),
    'skipped'  => count($skipped),
    'details'  => [
        'inserted' => $inserted,
        'skipped'  => $skipped
    ]
], JSON_PRETTY_PRINT);
