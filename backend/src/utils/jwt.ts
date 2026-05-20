import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '@/config';

export interface JWTPayload {
  userId: string;
  email:  string;
  role:   string;
}

/** Generate a signed JWT */
export const generateToken = (payload: JWTPayload): string => {
  const options: SignOptions = {
    expiresIn: (config.jwtExpiresIn || '7d') as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, config.jwtSecret, options);
};

/** Verify and decode a JWT — returns null if invalid */
export const verifyToken = (token: string): JWTPayload | null => {
  try {
    return jwt.verify(token, config.jwtSecret) as JWTPayload;
  } catch {
    return null;
  }
};

/** Decode without verification (for inspection only) */
export const decodeToken = (token: string): JWTPayload | null => {
  try {
    return jwt.decode(token) as JWTPayload;
  } catch {
    return null;
  }
};