<?php
require_once 'config.php';
requireLogin();

header('Content-Type: application/json');

$conn = getDBConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Get all courses
    $result = $conn->query("SELECT * FROM courses ORDER BY name");
    $courses = [];

    while ($row = $result->fetch_assoc()) {
        $courses[] = $row;
    }

    echo json_encode($courses);

} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'register') {
        $course_id = (int)$_POST['course_id'];
        $user_id = $_SESSION['user_id'];

        // Check if already registered
        $stmt = $conn->prepare("SELECT id FROM registrations WHERE user_id = ? AND course_id = ?");
        $stmt->bind_param("ii", $user_id, $course_id);
        $stmt->execute();
        if ($stmt->get_result()->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'Already registered for this course']);
            $stmt->close();
            exit();
        }
        $stmt->close();

        // Check course capacity
        $stmt = $conn->prepare("SELECT capacity, enrolled FROM courses WHERE id = ?");
        $stmt->bind_param("i", $course_id);
        $stmt->execute();
        $course = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if ($course['enrolled'] >= $course['capacity']) {
            echo json_encode(['success' => false, 'message' => 'Course is full']);
            exit();
        }

        // Register
        $stmt = $conn->prepare("INSERT INTO registrations (user_id, course_id) VALUES (?, ?)");
        $stmt->bind_param("ii", $user_id, $course_id);
        if ($stmt->execute()) {
            // Update enrolled count
            $conn->query("UPDATE courses SET enrolled = enrolled + 1 WHERE id = $course_id");
            echo json_encode(['success' => true, 'message' => 'Registration successful']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Registration failed']);
        }
        $stmt->close();

    } elseif ($action === 'unregister') {
        $course_id = (int)$_POST['course_id'];
        $user_id = $_SESSION['user_id'];

        $stmt = $conn->prepare("DELETE FROM registrations WHERE user_id = ? AND course_id = ?");
        $stmt->bind_param("ii", $user_id, $course_id);
        if ($stmt->execute()) {
            $conn->query("UPDATE courses SET enrolled = enrolled - 1 WHERE id = $course_id");
            echo json_encode(['success' => true, 'message' => 'Unregistration successful']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Unregistration failed']);
        }
        $stmt->close();
    }
}

$conn->close();
?>