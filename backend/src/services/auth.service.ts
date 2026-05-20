import bcrypt from 'bcryptjs';
import prisma from '@/config/database';
import { generateToken } from '@/utils/jwt';
import { generateOTP, sendOTPEmail, sendWelcomeEmail } from '@/utils/email';
import { AppError } from '@/middleware/error.middleware';
import { config } from '@/config';

export class AuthService {
  /**
   * Send OTP to email
   */
  async sendOTP(email: string): Promise<void> {
    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + config.otpExpiresIn * 60 * 1000);

    // Delete any existing OTPs for this email
    await prisma.oTPVerification.deleteMany({
      where: { email },
    });

    // Create new OTP
    await prisma.oTPVerification.create({
      data: {
        email,
        otp,
        expiresAt,
      },
    });

    // Send OTP email
    await sendOTPEmail(email, otp);
  }

  /**
   * Verify OTP and register/login user
   */
  async verifyOTP(email: string, otp: string, name?: string) {
    // Find OTP
    const otpRecord = await prisma.oTPVerification.findFirst({
      where: {
        email,
        otp,
        verified: false,
        expiresAt: { gte: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      throw new AppError('Invalid or expired OTP', 400);
    }

    // Mark OTP as verified
    await prisma.oTPVerification.update({
      where: { id: otpRecord.id },
      data: { verified: true },
    });

    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { email },
    });

    // If user doesn't exist, create new user (registration)
    if (!user) {
      if (!name) {
        throw new AppError('Name is required for new users', 400);
      }

      user = await prisma.user.create({
        data: {
          email,
          name,
          isVerified: true,
        },
      });

      // Create user analytics
      await prisma.userAnalytics.create({
        data: { userId: user.id },
      });

      // Send welcome email
      await sendWelcomeEmail(email, name);
    } else {
      // Update last login
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          lastLogin: new Date(),
          isVerified: true,
        },
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Create session
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await prisma.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
    };
  }

  /**
   * Guest login
   */
  async guestLogin() {
    const guestEmail = `guest_${Date.now()}@vopoi.com`;
    const guestName = `Guest_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const user = await prisma.user.create({
      data: {
        email: guestEmail,
        name: guestName,
        role: 'USER',
        isVerified: false,
      },
    });

    // Create user analytics
    await prisma.userAnalytics.create({
      data: { userId: user.id },
    });

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours for guests
    await prisma.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isGuest: true,
      },
    };
  }

  /**
   * Logout user
   */
  async logout(token: string): Promise<void> {
    await prisma.session.updateMany({
      where: { token },
      data: { isActive: false },
    });
  }

  /**
   * Get current user profile
   */
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        bio: true,
        isVerified: true,
        createdAt: true,
        lastLogin: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Get user analytics
    const analytics = await prisma.userAnalytics.findUnique({
      where: { userId },
    });

    return {
      ...user,
      analytics,
    };
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, data: { name?: string; bio?: string; avatar?: string }) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        bio: true,
        isVerified: true,
      },
    });

    return user;
  }
}

export default new AuthService();