import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { ChatConversation } from "../models/ChatConversation.js";

export async function getDashboardAnalytics() {
  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalProducts,
    lowStockProducts,
    recentOrders,
    revenueAgg,
    statusBreakdown,
    dailyRevenue,
    customersAgg,
    chatStats,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: { $in: ["new", "confirmed", "processing"] } }),
    Order.countDocuments({ status: "delivered" }),
    Order.countDocuments({ status: "cancelled" }),
    Product.countDocuments(),
    Product.find({ totalStock: { $lte: 10 } })
      .select("nameAr nameEn sku totalStock images price salePrice")
      .sort({ totalStock: 1 })
      .limit(8)
      .lean(),
    Order.find().sort({ createdAt: -1 }).limit(8).lean(),
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, totalRevenue: { $sum: "$total" } } },
    ]),
    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 }, revenue: { $sum: "$total" } } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),
    Order.aggregate([
      {
        $group: {
          _id: "$customer.phone",
          fullName: { $first: "$customer.fullName" },
          city: { $first: "$customer.city" },
          area: { $first: "$customer.area" },
          ordersCount: { $sum: 1 },
          totalSpent: {
            $sum: { $cond: [{ $ne: ["$status", "cancelled"] }, "$total", 0] },
          },
          lastOrderAt: { $max: "$createdAt" },
        },
      },
      { $sort: { lastOrderAt: -1 } },
      { $limit: 50 },
    ]),
    ChatConversation.aggregate([
      { $unwind: "$messages" },
      {
        $group: {
          _id: null,
          totalMessages: { $sum: 1 },
          outOfScopeCount: { $sum: { $cond: ["$messages.isOutOfScope", 1, 0] } },
          unansweredCount: { $sum: { $cond: ["$messages.unanswered", 1, 0] } },
        },
      },
    ]),
  ]);

  const unansweredQueries = await ChatConversation.aggregate([
    { $unwind: "$messages" },
    { $match: { "messages.unanswered": true } },
    { $sort: { "messages.timestamp": -1 } },
    { $limit: 15 },
    {
      $project: {
        _id: 0,
        sessionId: 1,
        language: 1,
        content: "$messages.content",
        timestamp: "$messages.timestamp",
      },
    },
  ]);

  const totalConversations = await ChatConversation.countDocuments();

  return {
    summary: {
      totalOrders,
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalProducts,
      lowStockCount: lowStockProducts.length,
    },
    lowStockProducts,
    recentOrders,
    statusBreakdown,
    revenueChart: dailyRevenue.map((d) => ({
      date: d._id,
      revenue: d.revenue,
      orders: d.orders,
    })),
    customers: customersAgg.map((c) => ({
      phone: c._id,
      fullName: c.fullName,
      city: c.city,
      area: c.area,
      ordersCount: c.ordersCount,
      totalSpent: c.totalSpent,
      lastOrderAt: c.lastOrderAt,
    })),
    chatbotAnalytics: {
      totalConversations,
      totalMessages: chatStats[0]?.totalMessages || 0,
      outOfScopeCount: chatStats[0]?.outOfScopeCount || 0,
      unansweredCount: chatStats[0]?.unansweredCount || 0,
      unansweredQueries,
    },
  };
}
