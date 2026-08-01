import bcrypt from 'bcryptjs';

export interface User {
  id: string;
  email: string;
  password?: string;
  name: string;
  role: 'admin' | 'student';
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
}

export interface FitnessClass {
  id: string;
  name: string;
  trainer: string;
  time: string;
  enrolled: number;
  maxCapacity: number;
  category: string;
  description: string;
}

export interface Enrollment {
  userId: string;
  classId: string;
}

// Seed users with properly hashed passwords
export const users: User[] = [
  {
    id: '1',
    email: 'admin@msphysical.com',
    password: bcrypt.hashSync('admin123', 10),
    name: 'Coach Alex',
    role: 'admin'
  },
  {
    id: '2',
    email: 'student@msphysical.com',
    password: bcrypt.hashSync('student123', 10),
    name: 'John Doe',
    role: 'student'
  }
];

export const fitnessClasses: FitnessClass[] = [
  { 
    id: 'c1', 
    name: 'Strength & Conditioning', 
    trainer: 'Coach Alex', 
    time: 'Monday & Wednesday, 08:00 AM', 
    enrolled: 14, 
    maxCapacity: 20, 
    category: 'Strength', 
    description: 'Build functional strength, core stability, and power using barbell, kettlebell, and bodyweight movements.' 
  },
  { 
    id: 'c2', 
    name: 'Cardio Endurance (HIIT)', 
    trainer: 'Coach Sarah', 
    time: 'Tuesday & Thursday, 07:00 AM', 
    enrolled: 18, 
    maxCapacity: 25, 
    category: 'Endurance', 
    description: 'High-intensity interval training designed to boost your cardiovascular capacity and burn calories efficiently.' 
  },
  { 
    id: 'c3', 
    name: 'Olympic Weightlifting', 
    trainer: 'Coach Alex', 
    time: 'Friday, 05:00 PM', 
    enrolled: 8, 
    maxCapacity: 12, 
    category: 'Strength', 
    description: 'Technical guidance and execution training for the Snatch, Clean & Jerk, and accessory lifts.' 
  },
  { 
    id: 'c4', 
    name: 'Flexibility & Recovery', 
    trainer: 'Coach Sarah', 
    time: 'Saturday, 09:00 AM', 
    enrolled: 12, 
    maxCapacity: 15, 
    category: 'Recovery', 
    description: 'Yoga-inspired stretching, foam rolling, and mobility routines to enhance recovery and prevent injury.' 
  },
  { 
    id: 'c5', 
    name: 'CrossFit Basics', 
    trainer: 'Coach Mike', 
    time: 'Monday & Wednesday, 06:00 PM', 
    enrolled: 19, 
    maxCapacity: 20, 
    category: 'Conditioning', 
    description: 'Introduction to CrossFit movements, scaling strategies, and high-intensity daily workouts (WODs).' 
  }
];

export const enrollments: Enrollment[] = [
  { userId: '2', classId: 'c1' },
  { userId: '2', classId: 'c4' }
];
