import { Request, Response, NextFunction } from "express";
import { Order } from "../models/Order.js";
import { createOrderSchema, updateOrderStatusSchema } from "../validators/schemas.js";
import { createGuestOrder, updateOrderStatusSafely } from "../services/orderService.js";
import { AppError } from "../middleware/errorHandler.js";

export async function placeOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createOrderSchema.parse(req.body);
    const order = await createGuestOrder(parsed);
    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
}

export async function getOrderByReference(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber }).lean();
    if (!order) throw new AppError("Order not found", 404);
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
}

export async function listOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status, search, page = "1", limit = "20" } = req.query as Record<string, string>;
    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { orderNumber: rx },
        { "customer.fullName": rx },
        { "customer.phone": rx },
        { "customer.city": rx },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Order.countDocuments(filter),
    ]);

    res.json({
      success: true,
      orders,
      pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateOrderStatusSchema.parse(req.body);
    const order = await updateOrderStatusSafely(String(req.params.id), parsed.status, parsed.internalNotes);
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
}
