-- Database creation script for Greenfield Institute Course Registration System

CREATE DATABASE IF NOT EXISTS greenfield_registration;

USE greenfield_registration;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    capacity INT NOT NULL,
    enrolled INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Registrations table
CREATE TABLE registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    UNIQUE KEY unique_registration (user_id, course_id)
);

-- Insert sample data
INSERT INTO users (username, password, email, role) VALUES
('admin', '






















', 'admin@greenfield.edu', 'admin'), -- password: password
('joe', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'joe@greenfield.edu', 'student'),
('jack', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'jack@greenfield.edu', 'student'),
('jules', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'jules@greenfield.edu', 'student'),
('samantha', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'samantha@greenfield.edu', 'student'),
('paul', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'paul@greenfield.edu', 'student'),
('vike', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'vike@greenfield.edu', 'student'),
('rue', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'rue@greenfield.edu', 'student'),
('alex', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'alex@greenfield.edu', 'student'),
('emma', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'emma@greenfield.edu', 'student');

INSERT INTO courses (name, description, capacity) VALUES
('Introduction to Computer Science', 'Basic concepts of programming and computer systems', 30),
('Data Structures and Algorithms', 'Advanced programming concepts', 25),
('Web Development', 'Building modern web applications', 20),
('Database Management', 'SQL and database design', 25),
('Operating Systems', 'Processes, threads, and memory management', 30),
('Software Engineering', 'Software development life cycle and tools', 35),
('Network Fundamentals', 'Networking principles and protocols', 30),
('Mobile App Development', 'Building apps for mobile devices', 20),
('Cybersecurity Basics', 'Security practices and threat mitigation', 25),
('Artificial Intelligence', 'Intro to AI and machine learning fundamentals', 20);

INSERT INTO registrations (user_id, course_id) VALUES
(2, 1),
(2, 4),
(3, 1),
(3, 2),
(4, 3),
(4, 7),
(5, 2),
(5, 5),
(6, 1),
(6, 6),
(7, 7),
(7, 9),
(8, 9),
(8, 10),
(9, 2),
(9, 8),
(10, 4),
(10, 1),
(3, 6),
(5, 10),
(2, 8),
(7, 3),
(9, 5);