import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import User from './models/userModel';
import FitnessClass from './models/classModel';
import Enrollment from './models/enrollmentModel';
import { protect, adminOnly, AuthenticatedRequest } from './middlewares/authMiddleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB().then(() => {
  seedDatabase();
});

// Enable CORS so the frontend can communicate with us
app.use(cors({
  origin: '*', // In production, specify the exact frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// --- Database Seeder ---
const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[database]: Database is empty. Seeding initial users, classes and bookings...');

      // Pre-hash default passwords
      const adminPassword = await bcrypt.hash('admin123', 10);
      const studentPassword = await bcrypt.hash('student123', 10);

      // Create Admin
      const admin = await User.create({
        name: 'Coach Alex',
        email: 'admin@msphysical.com',
        password: adminPassword,
        role: 'admin'
      });

      // Create Student
      const student = await User.create({
        name: 'John Doe',
        email: 'student@msphysical.com',
        password: studentPassword,
        role: 'student',
        fitnessLevel: 'intermediate',
        emergencyContact: 'Jane Doe (555-0199)'
      });

      // Create Classes
      const c1 = await FitnessClass.create({
        name: 'Strength & Conditioning',
        trainer: 'Coach Alex',
        time: 'Monday & Wednesday, 08:00 AM',
        enrolled: 0,
        maxCapacity: 20,
        category: 'Strength',
        difficulty: 'Beginner',
        description: 'Build functional strength, core stability, and power using barbell, kettlebell, and bodyweight movements.'
      });

      const c2 = await FitnessClass.create({
        name: 'Cardio Endurance (HIIT)',
        trainer: 'Coach Sarah',
        time: 'Tuesday & Thursday, 07:00 AM',
        enrolled: 0,
        maxCapacity: 25,
        category: 'Endurance',
        difficulty: 'Beginner',
        description: 'High-intensity interval training designed to boost your cardiovascular capacity and burn calories efficiently.'
      });

      const c3 = await FitnessClass.create({
        name: 'Olympic Weightlifting',
        trainer: 'Coach Alex',
        time: 'Friday, 05:00 PM',
        enrolled: 0,
        maxCapacity: 12,
        category: 'Strength',
        difficulty: 'Intermediate',
        description: 'Technical guidance and execution training for the Snatch, Clean & Jerk, and accessory lifts.'
      });

      const c4 = await FitnessClass.create({
        name: 'Flexibility & Recovery',
        trainer: 'Coach Sarah',
        time: 'Saturday, 09:00 AM',
        enrolled: 0,
        maxCapacity: 15,
        category: 'Recovery',
        difficulty: 'Beginner',
        description: 'Yoga-inspired stretching, foam rolling, and mobility routines to enhance recovery and prevent injury.'
      });

      const c5 = await FitnessClass.create({
        name: 'CrossFit Basics',
        trainer: 'Coach Mike',
        time: 'Monday & Wednesday, 06:00 PM',
        enrolled: 0,
        maxCapacity: 20,
        category: 'Conditioning',
        difficulty: 'Beginner',
        description: 'Introduction to CrossFit movements, scaling strategies, and high-intensity daily workouts (WODs).'
      });

      // Seed Student Enrollments
      await Enrollment.create({ userId: student._id, classId: c1._id, status: 'active' });
      await Enrollment.create({ userId: student._id, classId: c4._id, status: 'active' });

      // Update enrollment counter on seeded classes
      c1.enrolled = 1;
      await c1.save();
      c4.enrolled = 1;
      await c4.save();

      console.log('[database]: Database seeding completed successfully.');
    }
  } catch (err) {
    console.error('[database]: Error seeding database:', err);
  }
};

// --- Dashboard Statistics Helper ---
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

// Authentication Routes
app.use('/api/auth', authRoutes);

// Get Dashboard Data
app.get('/api/dashboard', (req, res) => {
  res.json(getDashboardStats());
});

// Get All Classes
app.get('/api/classes', async (req, res) => {
  try {
    const classes = await FitnessClass.find({});
    res.json(classes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch classes' });
  }
});

// Get User enrolled classes (Protected)
app.get('/api/classes/my-classes', protect, async (req: AuthenticatedRequest, res) => {
  const userId = req.user?._id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const activeEnrollments = await Enrollment.find({ userId, status: 'active' });
    const classIds = activeEnrollments.map(e => e.classId);
    const userClasses = await FitnessClass.find({ _id: { $in: classIds } });
    
    res.json(userClasses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user classes' });
  }
});

// Book/Enroll in a Class (Protected)
app.post('/api/classes/:id/enroll', protect, async (req: AuthenticatedRequest, res) => {
  const classId = req.params.id;
  const userId = req.user?._id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const targetClass = await FitnessClass.findById(classId);
    if (!targetClass) {
      return res.status(404).json({ error: 'Class not found' });
    }

    // Check if already enrolled actively
    const isEnrolled = await Enrollment.findOne({ userId, classId, status: 'active' });
    if (isEnrolled) {
      return res.status(400).json({ error: 'You are already enrolled in this class' });
    }

    // Check capacity
    if (targetClass.enrolled >= targetClass.maxCapacity) {
      return res.status(400).json({ error: 'Class is already at maximum capacity' });
    }

    // Create or reactivate enrollment record
    const existingRecord = await Enrollment.findOne({ userId, classId });
    if (existingRecord) {
      existingRecord.status = 'active';
      await existingRecord.save();
    } else {
      await Enrollment.create({ userId, classId, status: 'active' });
    }

    targetClass.enrolled += 1;
    await targetClass.save();

    res.json({ message: 'Enrolled successfully', targetClass });
  } catch (err: any) {
    console.error('Enrollment Error:', err);
    res.status(500).json({ error: 'Failed to enroll in class' });
  }
});

// Cancel Enrollment (Protected)
app.post('/api/classes/:id/cancel', protect, async (req: AuthenticatedRequest, res) => {
  const classId = req.params.id;
  const userId = req.user?._id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const targetClass = await FitnessClass.findById(classId);
    if (!targetClass) {
      return res.status(404).json({ error: 'Class not found' });
    }

    const enrollment = await Enrollment.findOne({ userId, classId, status: 'active' });
    if (!enrollment) {
      return res.status(400).json({ error: 'You are not enrolled in this class' });
    }

    // Unenroll
    enrollment.status = 'cancelled';
    await enrollment.save();

    targetClass.enrolled = Math.max(0, targetClass.enrolled - 1);
    await targetClass.save();

    res.json({ message: 'Enrollment cancelled successfully', targetClass });
  } catch (err) {
    console.error('Cancellation Error:', err);
    res.status(500).json({ error: 'Failed to cancel enrollment' });
  }
});

// Admin Route: Add a new class (Protected + Admin Only)
app.post('/api/classes', protect, adminOnly, async (req: AuthenticatedRequest, res) => {
  const { name, trainer, time, maxCapacity, category, description } = req.body;
  if (!name || !trainer || !time || !maxCapacity || !category || !description) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const newClass = await FitnessClass.create({
      name,
      trainer,
      time,
      enrolled: 0,
      maxCapacity: Number(maxCapacity),
      category,
      description
    });
    res.status(201).json(newClass);
  } catch (err) {
    console.error('Class Creation Error:', err);
    res.status(500).json({ error: 'Failed to create new class' });
  }
});

app.listen(PORT, () => {
  console.log(`[server]: Server is running at http://localhost:${PORT}`);
});
