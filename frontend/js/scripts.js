// Greenfield Institute Course Registration System - JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname.split('/').pop();

    if (currentPage === 'index.html' || currentPage === '') {
        initializeAuth();
        checkSession()
            .then(user => updateNavVisibility(user))
            .catch(() => updateNavVisibility(null));
    } else if (currentPage === 'student_dashboard.html') {
        ensureAuthenticated('student')
            .then(user => {
                updateNavVisibility(user);
                initializeStudentDashboard();
            })
            .catch(() => {});
    } else if (currentPage === 'admin_dashboard.html') {
        ensureAuthenticated('admin')
            .then(user => {
                updateNavVisibility(user);
                initializeAdminDashboard();
            })
            .catch(() => {});
    }
});

function checkSession() {
    return fetch('../backend/php/user.php', { credentials: 'same-origin' })
        .then(response => {
            if (!response.ok) {
                throw new Error('Not logged in');
            }
            return response.json();
        })
        .then(data => data.user);
}

function ensureAuthenticated(requiredRole) {
    return checkSession().then(user => {
        if (!user) {
            window.location.href = 'index.html';
            throw new Error('Unauthorized');
        }

        if (requiredRole && user.role !== requiredRole) {
            window.location.href = user.role === 'admin'
                ? 'admin_dashboard.html'
                : 'student_dashboard.html';
            throw new Error('Redirecting');
        }

        return user;
    }).catch(() => {
        window.location.href = 'index.html';
        throw new Error('Unauthorized');
    });
}

function updateNavVisibility(user) {
    const navStudent = document.getElementById('nav-student');
    const navAdmin = document.getElementById('nav-admin');
    const navLogout = document.getElementById('nav-logout');

    if (!navStudent || !navAdmin || !navLogout) return;

    if (user) {
        navStudent.classList.toggle('hidden', user.role !== 'student');
        navAdmin.classList.toggle('hidden', user.role !== 'admin');
        navLogout.classList.remove('hidden');
    } else {
        navStudent.classList.add('hidden');
        navAdmin.classList.add('hidden');
        navLogout.classList.add('hidden');
    }
}

// Authentication functions
function initializeAuth() {
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    // Tab switching
    loginTab.addEventListener('click', function() {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    });

    registerTab.addEventListener('click', function() {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
    });

    // Login form submission
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);

        fetch('../backend/php/login.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            const messageDiv = document.getElementById('login-message');
            if (data.success) {
                messageDiv.className = 'message success';
                messageDiv.textContent = 'Login successful!';
                setTimeout(() => {
                    window.location.href = data.role === 'admin' ? 'admin_dashboard.html' : 'student_dashboard.html';
                }, 1000);
            } else {
                messageDiv.className = 'message error';
                messageDiv.textContent = data.message;
            }
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('login-message').className = 'message error';
            document.getElementById('login-message').textContent = 'An error occurred. Please try again.';
        });
    });

    // Register form submission
    document.getElementById('registerForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);

        fetch('../backend/php/register.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            const messageDiv = document.getElementById('register-message');
            if (data.success) {
                messageDiv.className = 'message success';
                messageDiv.textContent = data.message;
                setTimeout(() => {
                    loginTab.click();
                }, 2000);
            } else {
                messageDiv.className = 'message error';
                messageDiv.textContent = data.message;
            }
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('register-message').className = 'message error';
            document.getElementById('register-message').textContent = 'An error occurred. Please try again.';
        });
    });
}

// Add fade-in animations to elements
function addFadeInAnimation() {
    const elements = document.querySelectorAll('.course-card, .stat-card, .feature-item');
    elements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';

        setTimeout(() => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Call animation function when content loads
function initializeStudentDashboard() {
    loadUserInfo();
    loadCourses();
    loadEnrolledCourses();

    // Search functionality
    document.getElementById('course-search').addEventListener('input', filterCourses);
    document.getElementById('course-filter').addEventListener('change', filterCourses);
    document.getElementById('register-selected-course').addEventListener('click', function() {
        const select = document.getElementById('course-select');
        const courseId = select.value;
        if (!courseId) {
            alert('Please select a course to register');
            return;
        }
        registerCourse(courseId);
    });

    // Add animations after content loads
    setTimeout(addFadeInAnimation, 500);
}

function loadUserInfo() {
    fetch('../backend/php/user.php')
        .then(response => response.json())
        .then(data => {
            document.getElementById('user-info').textContent = `Welcome, ${data.user.username}!`;
        })
        .catch(error => console.error('Error loading user info:', error));
}

function loadCourses() {
    fetch('../backend/php/courses.php')
        .then(response => response.json())
        .then(courses => {
            displayCourses(courses, 'courses-list', false);
            populateCourseSelect(courses);
            document.getElementById('total-courses').textContent = courses.length;
        })
        .catch(error => console.error('Error loading courses:', error));
}

function populateCourseSelect(courses) {
    const select = document.getElementById('course-select');
    if (!select) return;

    select.innerHTML = '<option value="">Select a course</option>';
    courses.forEach(course => {
        const option = document.createElement('option');
        option.value = course.id;
        option.textContent = `${course.name} (${course.enrolled}/${course.capacity})`;
        if (parseInt(course.enrolled, 10) >= parseInt(course.capacity, 10)) {
            option.disabled = true;
            option.textContent += ' - Full';
        }
        select.appendChild(option);
    });
}

function loadEnrolledCourses() {
    fetch('../backend/php/user.php')
        .then(response => response.json())
        .then(data => {
            displayCourses(data.enrolled_courses, 'enrolled-courses', true);
            document.getElementById('enrolled-count').textContent = data.enrolled_courses.length;
        })
        .catch(error => console.error('Error loading enrolled courses:', error));
}

function displayCourses(courses, containerId, isEnrolled) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    courses.forEach(course => {
        const courseCard = document.createElement('div');
        courseCard.className = 'course-card';
        courseCard.innerHTML = `
            <h4>${course.name}</h4>
            <p>${course.description}</p>
            <div class="course-info">
                <span>Capacity: ${course.capacity}</span>
                <span>Enrolled: ${course.enrolled}</span>
            </div>
            <div class="course-actions">
                ${isEnrolled ?
                    '<button class="btn btn-danger" onclick="unregisterCourse(' + course.id + ')">Unregister</button>' :
                    (course.enrolled < course.capacity ?
                        '<button class="btn" onclick="registerCourse(' + course.id + ')">Register</button>' :
                        '<span class="full-badge">Full</span>')
                }
            </div>
        `;
        container.appendChild(courseCard);
    });
}

function registerCourse(courseId) {
    const formData = new FormData();
    formData.append('action', 'register');
    formData.append('course_id', courseId);

    fetch('../backend/php/courses.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.success) {
            loadCourses();
            loadEnrolledCourses();
        }
    })
    .catch(error => console.error('Error:', error));
}

function unregisterCourse(courseId) {
    const formData = new FormData();
    formData.append('action', 'unregister');
    formData.append('course_id', courseId);

    fetch('../backend/php/courses.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.success) {
            loadCourses();
            loadEnrolledCourses();
        }
    })
    .catch(error => console.error('Error:', error));
}

function filterCourses() {
    const searchTerm = document.getElementById('course-search').value.toLowerCase();
    const filterValue = document.getElementById('course-filter').value;
    const courseCards = document.querySelectorAll('#courses-list .course-card');

    courseCards.forEach(card => {
        const title = card.querySelector('h4').textContent.toLowerCase();
        const description = card.querySelector('p').textContent.toLowerCase();
        const matchesSearch = title.includes(searchTerm) || description.includes(searchTerm);

        let matchesFilter = true;
        if (filterValue === 'available') {
            const capacityText = card.querySelector('.course-info').textContent;
            const enrolled = parseInt(capacityText.split('Enrolled: ')[1]);
            const capacity = parseInt(capacityText.split('Capacity: ')[1].split(' Enrolled:')[0]);
            matchesFilter = enrolled < capacity;
        }

        card.style.display = matchesSearch && matchesFilter ? 'block' : 'none';
    });
}

// Admin Dashboard functions
function initializeAdminDashboard() {
    loadUserInfo();
    loadAdminCourses();

    document.getElementById('add-course-btn').addEventListener('click', () => openCourseModal());

    // Add animations after content loads
    setTimeout(addFadeInAnimation, 500);
}

function loadAdminCourses() {
    fetch('../backend/php/admin_courses.php')
        .then(response => response.json())
        .then(data => {
            displayAdminCourses(data.courses);
            updateAdminStats(data);
            displayEnrolledStudents(data.enrolled_students);
        })
        .catch(error => console.error('Error loading courses:', error));
}

function updateAdminStats(data) {
    const totalCourses = data.courses.length;
    const totalRegistrations = data.total_registrations;

    document.getElementById('total-courses-admin').textContent = totalCourses;
    document.getElementById('total-student-accounts').textContent = data.total_students;
    document.getElementById('registered-students').textContent = data.registered_students_count;
    document.getElementById('total-registrations').textContent = totalRegistrations;
}

function displayEnrolledStudents(students) {
    const container = document.getElementById('enrolled-students-list');
    container.innerHTML = '';

    if (!students || students.length === 0) {
        container.innerHTML = '<p class="empty-message">No enrolled students found.</p>';
        return;
    }

    students.forEach(student => {
        const item = document.createElement('div');
        item.className = 'enrolled-item';
        item.innerHTML = `
            <div class="enrolled-details">
                <strong>${student.username}</strong>
                <span>${student.email}</span>
            </div>
            <div class="enrolled-course">${student.course_name}</div>
        `;
        container.appendChild(item);
    });
}

function displayAdminCourses(courses) {
    const container = document.getElementById('courses-list');
    container.innerHTML = '';

    courses.forEach(course => {
        const courseCard = document.createElement('div');
        courseCard.className = 'course-card';
        courseCard.innerHTML = `
            <h4>${course.name}</h4>
            <p>${course.description}</p>
            <div class="course-info">
                <span>Capacity: ${course.capacity}</span>
                <span>Registered: ${course.registered_students}</span>
            </div>
            <div class="course-actions">
                <button class="btn" onclick="editCourse(${course.id}, '${course.name}', '${course.description}', ${course.capacity})">Edit</button>
                <button class="btn btn-danger" onclick="deleteCourse(${course.id})">Delete</button>
            </div>
        `;
        container.appendChild(courseCard);
    });
}

function openCourseModal(courseId = null, name = '', description = '', capacity = '') {
    document.getElementById('course-id').value = courseId || '';
    document.getElementById('course-name').value = name;
    document.getElementById('course-description').value = description;
    document.getElementById('course-capacity').value = capacity;
    document.getElementById('modal-title').textContent = courseId ? 'Edit Course' : 'Add Course';
    document.getElementById('course-modal').style.display = 'block';
}

function editCourse(id, name, description, capacity) {
    openCourseModal(id, name, description, capacity);
}

function deleteCourse(id) {
    if (confirm('Are you sure you want to delete this course?')) {
        const formData = new FormData();
        formData.append('action', 'delete');
        formData.append('id', id);

        fetch('../backend/php/admin_courses.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message);
            if (data.success) {
                loadAdminCourses();
            }
        })
        .catch(error => console.error('Error:', error));
    }
}

// Modal event listeners
document.addEventListener('click', function(e) {
    const modal = document.getElementById('course-modal');
    if (modal && (e.target.classList.contains('close') || e.target.id === 'course-modal')) {
        modal.style.display = 'none';
    }
});

const courseForm = document.getElementById('course-form');
if (courseForm) {
    courseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        formData.append('action', document.getElementById('course-id').value ? 'update' : 'add');

        fetch('../backend/php/admin_courses.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message);
            if (data.success) {
                document.getElementById('course-modal').style.display = 'none';
                loadAdminCourses();
            }
        })
        .catch(error => console.error('Error:', error));
    });
}