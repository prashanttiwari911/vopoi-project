import 'dotenv/config';

export const config = {
  // Server
  port:    parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // Database
  databaseUrl: process.env.DATABASE_URL || '',

  // JWT
  jwtSecret:   process.env.JWT_SECRET   || 'change-this-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // Email
  email: {
    host:     process.env.SMTP_HOST     || 'smtp.gmail.com',
    port:     parseInt(process.env.SMTP_PORT || '587', 10),
    user:     process.env.SMTP_USER     || '',
    password: process.env.SMTP_PASS     || '',
    from:     process.env.EMAIL_FROM    || 'VoPoI <noreply@vopoi.com>',
  },

  // OTP
  otpExpiresIn: parseInt(process.env.OTP_EXPIRES_IN || '10', 10), // minutes

  // Frontend
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // CORS
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],

  // Rate Limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max:      100,
  },
};

export default config;
