import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";
import { env } from "../config/env.js";
import { loginSchema } from "../validators/schemas.js";
import { AppError } from "../middleware/errorHandler.js";
import { AuthRequest } from "../middleware/auth.js";

const COOKIE_NAME = "lamset_admin_token";

export async function loginAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = loginSchema.parse(req.body);
    const admin = await Admin.findOne({ email: parsed.email.toLowerCase() }).select("+password");

    if (!admin || !(await admin.comparePassword(parsed.password))) {
      throw new AppError("Invalid email or password", 401);
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = jwt.sign(
      { id: admin._id.toString(), role: admin.role },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"] }
    );

    const isProd = env.nodeEnv === "production";
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function logoutAdmin(_req: Request, res: Response): Promise<void> {
  const isProd = env.nodeEnv === "production";
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
  });
  res.json({ success: true, message: "Logged out successfully" });
}

export async function getCurrentAdmin(req: AuthRequest, res: Response): Promise<void> {
  if (!req.admin) {
    res.status(401).json({ success: false, message: "Not authenticated" });
    return;
  }
  res.json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
}
