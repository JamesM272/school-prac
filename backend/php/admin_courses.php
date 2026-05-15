<?php
require_once 'config.php';
requireAdmin();

header('Content-Type: application/json');

$conn = getDBConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Get all courses with registration count
    $result = $conn->query("SELECT c.*, COUNT(r.id) as registered_students FROM courses c LEFT JOIN registrations r ON c.id = r.course_id GROUP BY c.id ORDER BY c.name");
    $courses = [];

    while ($row = $result->fetch_assoc()) {
        $courses[] = $row;
    }

    $totalStudentsResult = $conn->query("SELECT COUNT(*) as total_students FROM users WHERE role = 'student'");
    $totalStudents = $totalStudentsResult->fetch_assoc()['total_students'];

    $totalRegistrationsResult = $conn->query("SELECT COUNT(*) as total_registrations FROM registrations");
    $totalRegistrations = $totalRegistrationsResult->fetch_assoc()['total_registrations'];

    $registeredStudentsResult = $conn->query("SELECT COUNT(DISTINCT user_id) as registered_students_count FROM registrations");
    $registeredStudentsCount = $registeredStudentsResult->fetch_assoc()['registered_students_count'];

    $enrolledStudentsResult = $conn->query("SELECT u.username, u.email, c.name as course_name FROM users u JOIN registrations r ON u.id = r.user_id JOIN courses c ON c.id = r.course_id ORDER BY u.username");
    $enrolled_students = [];
    while ($row = $enrolledStudentsResult->fetch_assoc()) {
        $enrolled_students[] = $row;
    }

    echo json_encode([
        'courses' => $courses,
        'total_students' => $totalStudents,
        'total_registrations' => $totalRegistrations,
        'registered_students_count' => $registeredStudentsCount,
        'enrolled_students' => $enrolled_students
    ]);

} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'add') {
        $name = trim($_POST['name']);
        $description = trim($_POST['description']);
        $capacity = (int)$_POST['capacity'];

        if (empty($name) || $capacity <= 0) {
            echo json_encode(['success' => false, 'message' => 'Invalid course data']);
            exit();
        }

        $stmt = $conn->prepare("INSERT INTO courses (name, description, capacity) VALUES (?, ?, ?)");
        $stmt->bind_param("ssi", $name, $description, $capacity);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Course added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to add course']);
        }
        $stmt->close();

    } elseif ($action === 'update') {
        $id = (int)$_POST['id'];
        $name = trim($_POST['name']);
        $description = trim($_POST['description']);
        $capacity = (int)$_POST['capacity'];

        if (empty($name) || $capacity <= 0) {
            echo json_encode(['success' => false, 'message' => 'Invalid course data']);
            exit();
        }

        $stmt = $conn->prepare("UPDATE courses SET name = ?, description = ?, capacity = ? WHERE id = ?");
        $stmt->bind_param("ssii", $name, $description, $capacity, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Course updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to update course']);
        }
        $stmt->close();

    } elseif ($action === 'delete') {
        $id = (int)$_POST['id'];

        // Check if students are registered
        $stmt = $conn->prepare("SELECT COUNT(*) as count FROM registrations WHERE course_id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $count = $stmt->get_result()->fetch_assoc()['count'];
        $stmt->close();

        if ($count > 0) {
            echo json_encode(['success' => false, 'message' => 'Cannot delete course with registered students']);
            exit();
        }

        $stmt = $conn->prepare("DELETE FROM courses WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Course deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to delete course']);
        }
        $stmt->close();
    }
}

$conn->close();
?>