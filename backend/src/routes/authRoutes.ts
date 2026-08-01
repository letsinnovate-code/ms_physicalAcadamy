import { Router } from 'express';
import { 
  register, 
  login, 
  forgotPassword, 
  resetPassword, 
  logout, 
  profile,
  updateProfile
} from '../controllers/authController';
import { 
  protect, 
  validateLogin, 
  validateRegister 
} from '../middlewares/authMiddleware';

const router = Router();

// Public routes
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// Protected routes
router.post('/logout', protect, logout);
router.get('/profile', protect, profile);
router.put('/profile', protect, updateProfile);

export default router;
