import { Request, Response, NextFunction } from "express";
import { StoreSettings } from "../models/StoreSettings.js";

export async function getPublicSettings(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    let settings = await StoreSettings.findOne().select("-newsletterSubscribers");
    if (!settings) {
      settings = await StoreSettings.create({});
    }
    res.json({ success: true, settings });
  } catch (error) {
    next(error);
  }
}

export async function updateStoreSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({});
    }
    Object.assign(settings, req.body);
    await settings.save();
    res.json({ success: true, settings });
  } catch (error) {
    next(error);
  }
}

export async function subscribeNewsletter(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ success: false, message: "Valid email is required" });
      return;
    }
    await StoreSettings.updateOne({}, { $addToSet: { newsletterSubscribers: email } }, { upsert: true });
    res.json({ success: true, message: "Subscribed successfully" });
  } catch (error) {
    next(error);
  }
}
