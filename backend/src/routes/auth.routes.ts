import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const auth   = new AuthController();

// Public
router.post('/send-otp',   auth.sendOTP);
router.post('/verify-otp', auth.verifyOTP);
router.post('/guest',      auth.guestLogin);

// Protected
router.post('/logout',   authenticate, auth.logout);
router.get('/profile',   authenticate, auth.getProfile);
router.patch('/profile', authenticate, auth.updateProfile);

export default router;