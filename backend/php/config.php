<?php
// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root'); // Change this to your MySQL username
define('DB_PASS', ''); // Change this to your MySQL password
define('DB_NAME', 'greenfield_registration');

// Create connection
function getDBConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error);
    }

    return $conn;
}

// Start session
session_start();

// Helper function to check if user is logged in
function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

// Helper function to check if user is admin
function isAdmin() {
    return isset($_SESSION['role']) && $_SESSION['role'] === 'admin';
}

function sendJsonError($status, $message) {
    header('Content-Type: application/json');
    http_response_code($status);
    echo json_encode(['success' => false, 'message' => $message]);
    exit();
}

// Helper function to return JSON error if not logged in
function requireLogin() {
    if (!isLoggedIn()) {
        sendJsonError(401, 'Unauthorized');
    }
}

// Helper function to return JSON error if not admin
function requireAdmin() {
    if (!isAdmin()) {
        sendJsonError(403, 'Forbidden');
    }
}
?>