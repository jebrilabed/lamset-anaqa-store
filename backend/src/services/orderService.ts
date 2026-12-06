import crypto from "crypto";
import { Order, IOrder, OrderStatus } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { StoreSettings } from "../models/StoreSettings.js";
import { AppError } from "../middleware/errorHandler.js";

interface CreateOrderInput {
  customer: {
    fullName: string;
    phone: string;
    city: string;
    area: string;
    address: string;
    notes?: string;
  };
  items: {
    productId: string;
    size: string;
    colorEn: string;
    quantity: number;
  }[];
  idempotencyKey?: string;
}

export async function createGuestOrder(input: CreateOrderInput): Promise<IOrder> {
  // Prevent duplicate submissions via idempotency key
  if (input.idempotencyKey) {
    const existing = await Order.findOne({ idempotencyKey: input.idempotencyKey });
    if (existing) {
      return existing;
    }
  }

  const settings = (await StoreSettings.findOne()) || (await StoreSettings.create({}));
  const orderItems = [];
  let subtotal = 0;

  // Validate and reserve stock per item
  const stockAdjustments: { productId: string; size: string; colorEn: string; quantity: number }[] = [];

  for (const reqItem of input.items) {
    const product = await Product.findOne({ _id: reqItem.productId, isPublished: true });
    if (!product) {
      throw new AppError(`Product not found or unavailable`, 404);
    }

    const variant = product.variants.find(
      (v) => v.size === reqItem.size && v.color.toLowerCase() === reqItem.colorEn.toLowerCase()
    );

    if (!variant) {
      throw new AppError(
        `Selected size (${reqItem.size}) or color (${reqItem.colorEn}) is not available for ${product.nameEn}`,
        400
      );
    }

    if (variant.stock < reqItem.quantity) {
      throw new AppError(
        `Insufficient stock for ${product.nameEn} (${reqItem.size} / ${reqItem.colorEn}). Available: ${variant.stock}`,
        400
      );
    }

    const unitPrice =
      product.salePrice !== null && product.salePrice !== undefined && product.salePrice < product.price
        ? product.salePrice
        : product.price;

    const lineTotal = Number((unitPrice * reqItem.quantity).toFixed(2));
    subtotal += lineTotal;

    const colorObj = product.colors.find(
      (c) => c.nameEn.toLowerCase() === reqItem.colorEn.toLowerCase()
    );

    orderItems.push({
      product: product._id,
      productNameAr: product.nameAr,
      productNameEn: product.nameEn,
      productSlug: product.slug,
      productImage: product.images[0],
      sku: variant.sku || product.sku,
      size: reqItem.size,
      colorAr: colorObj?.nameAr || reqItem.colorEn,
      colorEn: colorObj?.nameEn || reqItem.colorEn,
      unitPrice,
      quantity: reqItem.quantity,
      lineTotal,
    });

    stockAdjustments.push({
      productId: product._id.toString(),
      size: variant.size,
      colorEn: variant.color,
      quantity: reqItem.quantity,
    });
  }

  // Deduct stock safely
  for (const adj of stockAdjustments) {
    const prod = await Product.findById(adj.productId);
    if (!prod) continue;
    const v = prod.variants.find((item) => item.size === adj.size && item.color === adj.colorEn);
    if (v) {
      v.stock = Math.max(0, v.stock - adj.quantity);
    }
    await prod.save();
  }

  const shippingFee =
    subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const total = Number((subtotal + shippingFee).toFixed(2));
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 9999);
  const orderNumber = `LA-${year}-${suffix}-${Date.now().toString().slice(-3)}`;

  const order = await Order.create({
    orderNumber,
    customer: input.customer,
    items: orderItems,
    subtotal,
    shippingFee,
    total,
    currency: settings.currency,
    paymentMethod: "cod",
    status: "new",
    inventoryDeducted: true,
    idempotencyKey: input.idempotencyKey,
  });

  return order;
}

export async function updateOrderStatusSafely(
  orderId: string,
  newStatus: OrderStatus,
  internalNotes?: string
): Promise<IOrder> {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError("Order not found", 404);
  }

  const shouldRestoreInventory = newStatus === "cancelled" && order.inventoryDeducted;
  const shouldDeductInventory = newStatus !== "cancelled" && !order.inventoryDeducted;

  if (shouldRestoreInventory) {
    for (const item of order.items) {
      const prod = await Product.findById(item.product);
      if (!prod) continue;
      const v = prod.variants.find(
        (variant) =>
          variant.size === item.size &&
          variant.color.toLowerCase() === item.colorEn.toLowerCase()
      );
      if (v) {
        v.stock += item.quantity;
        await prod.save();
      }
    }
    order.inventoryDeducted = false;
  } else if (shouldDeductInventory) {
    for (const item of order.items) {
      const prod = await Product.findById(item.product);
      if (!prod) {
        throw new AppError(`Product ${item.productNameEn} no longer exists`, 400);
      }
      const v = prod.variants.find(
        (variant) =>
          variant.size === item.size &&
          variant.color.toLowerCase() === item.colorEn.toLowerCase()
      );
      if (!v || v.stock < item.quantity) {
        throw new AppError(
          `Insufficient stock to reactivate order for ${item.productNameEn}`,
          400
        );
      }
      v.stock -= item.quantity;
      await prod.save();
    }
    order.inventoryDeducted = true;
  }

  order.status = newStatus;
  if (internalNotes !== undefined) {
    order.internalNotes = internalNotes;
  }

  await order.save();
  return order;
}
