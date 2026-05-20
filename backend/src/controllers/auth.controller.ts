import { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/error.middleware';
import authService from '@/services/auth.service';

export class AuthController {
  /**
   * Send OTP
   * POST /api/auth/send-otp
   */
  sendOTP = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;

    await authService.sendOTP(email);

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully to your email',
    });
  });

  /**
   * Verify OTP
   * POST /api/auth/verify-otp
   */
  verifyOTP = asyncHandler(async (req: Request, res: Response) => {
    const { email, otp, name } = req.body;

    const result = await authService.verifyOTP(email, otp, name);

    res.status(200).json({
      success: true,
      message: 'Authentication successful',
      data: result,
    });
  });

  /**
   * Guest login
   * POST /api/auth/guest
   */
  guestLogin = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.guestLogin();

    res.status(200).json({
      success: true,
      message: 'Guest login successful',
      data: result,
    });
  });

  /**
   * Logout
   * POST /api/auth/logout
   */
  logout = asyncHandler(async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.substring(7) || '';

    await authService.logout(token);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  });

  /**
   * Get current user profile
   * GET /api/auth/me
   */
  getProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const profile = await authService.getProfile(userId);

    res.status(200).json({
      success: true,
      data: profile,
    });
  });

  /**
   * Update profile
   * PUT /api/auth/profile
   */
  updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { name, bio, avatar } = req.body;

    const user = await authService.updateProfile(userId, { name, bio, avatar });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  });
}

export default new AuthController();