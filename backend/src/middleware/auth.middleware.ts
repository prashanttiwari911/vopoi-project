import { Request, Response, NextFunction } from 'express';
import { verifyToken, JWTPayload } from '@/utils/jwt';
import prisma from '@/config/database';

// ── Extend Express Request ────────────────────────────────────────────────────
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload & { id: string };
    }
  }
}

/** Require a valid JWT in Authorization header */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
      return;
    }

    const token   = authHeader.substring(7);
    const decoded = verifyToken(token);
    if (!decoded) {
      res.status(401).json({ success: false, message: 'Invalid or expired token.' });
      return;
    }

    // Confirm user still exists and is not banned
    const user = await prisma.user.findUnique({
      where:  { id: decoded.userId },
      select: { id: true, email: true, role: true, isBanned: true },
    });

    if (!user || user.isBanned) {
      res.status(401).json({ success: false, message: 'User not found or suspended.' });
      return;
    }

    req.user = { ...decoded, id: decoded.userId };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Authentication failed.' });
  }
};

/** Require ADMIN role — use after authenticate */
export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }
  if (req.user.role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Admin privileges required.' });
    return;
  }
  next();
};

/** Alias for requireAdmin */
export const isAdmin = requireAdmin;

/** Optional auth — populates req.user if token present, never blocks */
export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const decoded = verifyToken(authHeader.substring(7));
      if (decoded) {
        const user = await prisma.user.findUnique({
          where:  { id: decoded.userId },
          select: { id: true, email: true, role: true, isBanned: true },
        });
        if (user && !user.isBanned) {
          req.user = { ...decoded, id: decoded.userId };
        }
      }
    }
  } catch { /* ignore */ }
  next();
};