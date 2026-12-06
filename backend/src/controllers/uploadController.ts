import { Request, Response, NextFunction } from "express";
import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";
import { AppError } from "../middleware/errorHandler.js";

export async function uploadImage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      throw new AppError("No file uploaded", 400);
    }

    const mediaType: "image" | "video" = req.file.mimetype.startsWith("video/") ? "video" : "image";
    const fileName = req.file.originalname || `media-${Date.now()}`;

    if (isCloudinaryConfigured()) {
      const b64 = req.file.buffer.toString("base64");
      const dataUri = `data:${req.file.mimetype};base64,${b64}`;
      const result = await cloudinary.uploader.upload(dataUri, {
        folder: "lamset-anaqa/products",
        resource_type: "auto",
      });
      res.json({ success: true, url: result.secure_url, publicId: result.public_id, type: mediaType, name: fileName });
      return;
    }

    // Fallback when Cloudinary keys are not yet configured in .env: return base64 data URL
    const b64 = req.file.buffer.toString("base64");
    const url = `data:${req.file.mimetype};base64,${b64}`;
    res.json({
      success: true,
      url,
      type: mediaType,
      name: fileName,
      warning: "Cloudinary credentials not configured; using inline data URL.",
    });
  } catch (error) {
    next(error);
  }
}
