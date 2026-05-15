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
('joe', 'joejoe12345', 'joe@greenfield.edu', 'student'),
('jack', 'jackjack12345', 'jack@greenfield.edu', 'student'),
('jules', 'julesjules12345', 'jules@greenfield.edu', 'student'),
('samantha', 'samanthasamantha12345', 'samantha@greenfield.edu', 'student'),
('paul', 'paulpaul12345', 'paul@greenfield.edu', 'student'),
('vike', 'vikevike12345', 'vike@greenfield.edu', 'student'),
('rue', 'ruerue12345', 'rue@greenfield.edu', 'student'),
('alex', 'alexalex12345', 'alex@greenfield.edu', 'student'),
('emma', 'emmaemma12345', 'emma@greenfield.edu', 'student');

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