const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 3000;

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'greenfield_registration',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

app.use(express.static(path.join(__dirname)));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'greenfield-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax'
  }
}));

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.userId || req.session.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }
  next();
}

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.json({ success: false, message: 'Please fill in all fields' });
    }

    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      'SELECT id, password, role FROM users WHERE username = ?',
      [username.trim()]
    );
    connection.release();

    if (rows.length !== 1) {
      return res.json({ success: false, message: 'User not found' });
    }

    const user = rows[0];
    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.json({ success: false, message: 'Invalid credentials' });
    }

    req.session.userId = user.id;
    req.session.username = username.trim();
    req.session.role = user.role;

    res.json({ success: true, role: user.role });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password, confirm_password } = req.body;
    if (!username || !email || !password || !confirm_password) {
      return res.json({ success: false, message: 'Please fill in all fields' });
    }

    if (password !== confirm_password) {
      return res.json({ success: false, message: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const connection = await pool.getConnection();
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username.trim(), email.trim()]
    );

    if (existing.length > 0) {
      connection.release();
      return res.json({ success: false, message: 'Username or email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await connection.execute(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username.trim(), email.trim(), hashedPassword, 'student']
    );
    connection.release();

    res.json({ success: true, message: 'Registration successful' });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/user', requireAuth, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [userRows] = await connection.execute(
      'SELECT username, email, role FROM users WHERE id = ?',
      [req.session.userId]
    );
    const [enrolledRows] = await connection.execute(
      'SELECT c.* FROM courses c JOIN registrations r ON c.id = r.course_id WHERE r.user_id = ?',
      [req.session.userId]
    );
    connection.release();

    res.json({ user: userRows[0], enrolled_courses: enrolledRows });
  } catch (error) {
    console.error('User info error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/courses', requireAuth, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute('SELECT * FROM courses ORDER BY name');
    connection.release();
    res.json(rows);
  } catch (error) {
    console.error('Load courses error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/courses', requireAuth, async (req, res) => {
  try {
    const { action, course_id } = req.body;
    const courseId = parseInt(course_id, 10);
    const userId = req.session.userId;

    if (!courseId) {
      return res.json({ success: false, message: 'Invalid course selection' });
    }

    const connection = await pool.getConnection();

    if (action === 'register') {
      const [existing] = await connection.execute(
        'SELECT id FROM registrations WHERE user_id = ? AND course_id = ?',
        [userId, courseId]
      );
      if (existing.length > 0) {
        connection.release();
        return res.json({ success: false, message: 'Already registered for this course' });
      }

      const [courseRows] = await connection.execute(
        'SELECT capacity, enrolled FROM courses WHERE id = ?',
        [courseId]
      );
      const course = courseRows[0];
      if (!course || course.enrolled >= course.capacity) {
        connection.release();
        return res.json({ success: false, message: 'Course is full' });
      }

      await connection.execute(
        'INSERT INTO registrations (user_id, course_id) VALUES (?, ?)',
        [userId, courseId]
      );
      await connection.execute(
        'UPDATE courses SET enrolled = enrolled + 1 WHERE id = ?',
        [courseId]
      );
      connection.release();
      return res.json({ success: true, message: 'Registration successful' });
    }

    if (action === 'unregister') {
      await connection.execute(
        'DELETE FROM registrations WHERE user_id = ? AND course_id = ?',
        [userId, courseId]
      );
      await connection.execute(
        'UPDATE courses SET enrolled = enrolled - 1 WHERE id = ?',
        [courseId]
      );
      connection.release();
      return res.json({ success: true, message: 'Unregistration successful' });
    }

    connection.release();
    res.json({ success: false, message: 'Action not recognized' });
  } catch (error) {
    console.error('Course action error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/courses', requireAdmin, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      'SELECT c.*, COUNT(r.id) AS registered_students FROM courses c LEFT JOIN registrations r ON c.id = r.course_id GROUP BY c.id ORDER BY c.name'
    );
    const [studentCount] = await connection.execute(
      'SELECT COUNT(*) AS count FROM users WHERE role = ?',
      ['student']
    );
    const [registrationCount] = await connection.execute(
      'SELECT COUNT(*) AS count FROM registrations'
    );
    const [registeredStudentCount] = await connection.execute(
      'SELECT COUNT(DISTINCT user_id) AS count FROM registrations'
    );
    const [enrolledStudents] = await connection.execute(
      'SELECT u.username, u.email, c.name AS course_name FROM users u JOIN registrations r ON u.id = r.user_id JOIN courses c ON c.id = r.course_id ORDER BY u.username'
    );
    connection.release();
    res.json({
      courses: rows,
      total_students: studentCount[0].count,
      registered_students_count: registeredStudentCount[0].count,
      total_registrations: registrationCount[0].count,
      enrolled_students: enrolledStudents
    });
  } catch (error) {
    console.error('Admin courses load error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/admin/courses', requireAdmin, async (req, res) => {
  try {
    const { action, id, name, description, capacity } = req.body;
    const connection = await pool.getConnection();

    if (action === 'add') {
      if (!name || !capacity || parseInt(capacity, 10) <= 0) {
        connection.release();
        return res.json({ success: false, message: 'Invalid course data' });
      }
      await connection.execute(
        'INSERT INTO courses (name, description, capacity) VALUES (?, ?, ?)',
        [name.trim(), description.trim(), parseInt(capacity, 10)]
      );
      connection.release();
      return res.json({ success: true, message: 'Course added successfully' });
    }

    if (action === 'update') {
      if (!id || !name || !capacity || parseInt(capacity, 10) <= 0) {
        connection.release();
        return res.json({ success: false, message: 'Invalid course data' });
      }
      await connection.execute(
        'UPDATE courses SET name = ?, description = ?, capacity = ? WHERE id = ?',
        [name.trim(), description.trim(), parseInt(capacity, 10), parseInt(id, 10)]
      );
      connection.release();
      return res.json({ success: true, message: 'Course updated successfully' });
    }

    if (action === 'delete') {
      const courseId = parseInt(id, 10);
      const [countRows] = await connection.execute(
        'SELECT COUNT(*) AS count FROM registrations WHERE course_id = ?',
        [courseId]
      );
      if (countRows[0].count > 0) {
        connection.release();
        return res.json({ success: false, message: 'Cannot delete course with registered students' });
      }
      await connection.execute('DELETE FROM courses WHERE id = ?', [courseId]);
      connection.release();
      return res.json({ success: true, message: 'Course deleted successfully' });
    }

    connection.release();
    res.json({ success: false, message: 'Action not recognized' });
  } catch (error) {
    console.error('Admin course action error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Logout failed' });
    }
    res.clearCookie('connect.sid');
    res.redirect('/index.html');
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
