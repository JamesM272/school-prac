<?php
require_once 'config.php';
requireLogin();

header('Content-Type: application/json');

$conn = getDBConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Get user info
    $user_id = $_SESSION['user_id'];
    $stmt = $conn->prepare("SELECT username, email, role FROM users WHERE id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    // Get enrolled courses
    $stmt = $conn->prepare("SELECT c.* FROM courses c JOIN registrations r ON c.id = r.course_id WHERE r.user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $enrolled_courses = [];
    while ($row = $result->fetch_assoc()) {
        $enrolled_courses[] = $row;
    }

    echo json_encode([
        'user' => $user,
        'enrolled_courses' => $enrolled_courses
    ]);

    $stmt->close();
}

$conn->close();
?>