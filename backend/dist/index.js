"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Enable CORS so the frontend (running on a different port like 3000) can communicate with us
app.use((0, cors_1.default)({
    origin: '*', // In production, we'd specify the exact frontend URL
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express_1.default.json());
// --- Mock Database ---
// Users for Authentication
let users = [
    { id: '1', email: 'admin@msphysical.com', password: 'admin123', name: 'Coach Alex', role: 'admin' },
    { id: '2', email: 'student@msphysical.com', password: 'student123', name: 'John Doe', role: 'student' }
];
// Classes
let fitnessClasses = [
    { id: 'c1', name: 'Strength & Conditioning', trainer: 'Coach Alex', time: 'Monday & Wednesday, 08:00 AM', enrolled: 14, maxCapacity: 20, category: 'Strength', description: 'Build functional strength, core stability, and power using barbell, kettlebell, and bodyweight movements.' },
    { id: 'c2', name: 'Cardio Endurance (HIIT)', trainer: 'Coach Sarah', time: 'Tuesday & Thursday, 07:00 AM', enrolled: 18, maxCapacity: 25, category: 'Endurance', description: 'High-intensity interval training designed to boost your cardiovascular capacity and burn calories efficiently.' },
    { id: 'c3', name: 'Olympic Weightlifting', trainer: 'Coach Alex', time: 'Friday, 05:00 PM', enrolled: 8, maxCapacity: 12, category: 'Strength', description: 'Technical guidance and execution training for the Snatch, Clean & Jerk, and accessory lifts.' },
    { id: 'c4', name: 'Flexibility & Recovery', trainer: 'Coach Sarah', time: 'Saturday, 09:00 AM', enrolled: 12, maxCapacity: 15, category: 'Recovery', description: 'Yoga-inspired stretching, foam rolling, and mobility routines to enhance recovery and prevent injury.' },
    { id: 'c5', name: 'CrossFit Basics', trainer: 'Coach Mike', time: 'Monday & Wednesday, 06:00 PM', enrolled: 19, maxCapacity: 20, category: 'Conditioning', description: 'Introduction to CrossFit movements, scaling strategies, and high-intensity daily workouts (WODs).' }
];
// Student Enrollments
let enrollments = [
    { userId: '2', classId: 'c1' },
    { userId: '2', classId: 'c4' }
];
// Dashboard Statistics
const getDashboardStats = () => {
    const totalStudents = 142;
    const activeTrainers = 3;
    const classesToday = 4;
    const monthlyRevenue = 8400;
    // Chart data
    const attendanceHistory = [
        { day: 'Mon', attendance: 88 },
        { day: 'Tue', attendance: 92 },
        { day: 'Wed', attendance: 85 },
        { day: 'Thu', attendance: 89 },
        { day: 'Fri', attendance: 94 },
        { day: 'Sat', attendance: 78 }
    ];
    const distribution = [
        { name: 'Strength', count: 2 },
        { name: 'Endurance', count: 1 },
        { name: 'Recovery', count: 1 },
        { name: 'Conditioning', count: 1 }
    ];
    return {
        metrics: {
            totalStudents,
            activeTrainers,
            classesToday,
            monthlyRevenue
        },
        attendanceHistory,
        distribution
    };
};
// --- Routes ---
// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});
// Authentication
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    // Simply mock a token
    const token = `mock-jwt-token-for-${user.id}-${user.role}`;
    res.json({
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});
// Get Current User Profile (using headers)
app.get('/api/auth/profile', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    const userId = parts[4]; // Extract userId from the mock token format: mock-jwt-token-for-<id>-<role>
    const user = users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    res.json({
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});
// Get Dashboard Data
app.get('/api/dashboard', (req, res) => {
    res.json(getDashboardStats());
});
// Get All Classes
app.get('/api/classes', (req, res) => {
    res.json(fitnessClasses);
});
// Get User enrolled classes
app.get('/api/classes/my-classes', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    const userId = parts[4];
    const userEnrollments = enrollments.filter(e => e.userId === userId);
    const userClasses = fitnessClasses.filter(c => userEnrollments.some(e => e.classId === c.id));
    res.json(userClasses);
});
// Book/Enroll in a Class
app.post('/api/classes/:id/enroll', (req, res) => {
    const classId = req.params.id;
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    const userId = parts[4];
    const targetClass = fitnessClasses.find(c => c.id === classId);
    if (!targetClass) {
        return res.status(404).json({ error: 'Class not found' });
    }
    // Check if already enrolled
    const isEnrolled = enrollments.some(e => e.userId === userId && e.classId === classId);
    if (isEnrolled) {
        return res.status(400).json({ error: 'You are already enrolled in this class' });
    }
    // Check capacity
    if (targetClass.enrolled >= targetClass.maxCapacity) {
        return res.status(400).json({ error: 'Class is already at maximum capacity' });
    }
    // Enroll
    targetClass.enrolled += 1;
    enrollments.push({ userId, classId });
    res.json({ message: 'Enrolled successfully', targetClass });
});
// Cancel Enrollment
app.post('/api/classes/:id/cancel', (req, res) => {
    const classId = req.params.id;
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    const userId = parts[4];
    const targetClass = fitnessClasses.find(c => c.id === classId);
    if (!targetClass) {
        return res.status(404).json({ error: 'Class not found' });
    }
    const enrollmentIndex = enrollments.findIndex(e => e.userId === userId && e.classId === classId);
    if (enrollmentIndex === -1) {
        return res.status(400).json({ error: 'You are not enrolled in this class' });
    }
    // Unenroll
    targetClass.enrolled = Math.max(0, targetClass.enrolled - 1);
    enrollments.splice(enrollmentIndex, 1);
    res.json({ message: 'Enrollment cancelled successfully', targetClass });
});
// Admin Route: Add a new class
app.post('/api/classes', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    const role = parts[5]; // Extract role from mock token format
    if (role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden: Admins only' });
    }
    const { name, trainer, time, maxCapacity, category, description } = req.body;
    if (!name || !trainer || !time || !maxCapacity || !category || !description) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    const newClass = {
        id: `c${fitnessClasses.length + 1}`,
        name,
        trainer,
        time,
        enrolled: 0,
        maxCapacity: Number(maxCapacity),
        category,
        description
    };
    fitnessClasses.push(newClass);
    res.status(201).json(newClass);
});
app.listen(PORT, () => {
    console.log(`[server]: Server is running at http://localhost:${PORT}`);
});
