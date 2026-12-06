import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { Admin, IAdmin } from "../models/Admin.js";

export interface AuthRequest extends Request {
  admin?: IAdmin;
}

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const cookieToken = req.cookies?.lamset_admin_token;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : undefined;
    const token = cookieToken || bearerToken;

    if (!token) {
      res.status(401).json({ success: false, message: "Authentication required" });
      return;
    }

    const decoded = jwt.verify(token, env.jwtSecret) as { id: string; role: string };
    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      res.status(401).json({ success: false, message: "Invalid or expired session" });
      return;
    }

    req.admin = admin;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
}
