"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardChartData = exports.getDashboardStats = void 0;
const order_model_1 = __importDefault(require("../models/order.model"));
const user_model_1 = __importDefault(require("../models/user.model"));
const product_model_1 = require("../models/product.model");
const getDashboardStats = async (req, res) => {
    try {
        const timeRange = req.query.timeRange || "30d";
        // Calculate date ranges
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        let dateFilter;
        switch (timeRange) {
            case "7d":
                dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case "30d":
                dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
            default:
                dateFilter = new Date(0); // All time
        }
        // ===== REVENUE STATS =====
        const allOrders = await order_model_1.default.find({
            created_date: { $gte: dateFilter },
        }).lean();
        const todayOrders = await order_model_1.default.find({
            created_date: { $gte: today },
        }).lean();
        const thisMonthOrders = await order_model_1.default.find({
            created_date: { $gte: startOfMonth },
        }).lean();
        const lastMonthOrders = await order_model_1.default.find({
            created_date: { $gte: startOfLastMonth, $lte: endOfLastMonth },
        }).lean();
        const totalRevenue = allOrders.reduce((sum, order) => sum + order.total, 0);
        const todayRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
        const thisMonthRevenue = thisMonthOrders.reduce((sum, order) => sum + order.total, 0);
        const lastMonthRevenue = lastMonthOrders.reduce((sum, order) => sum + order.total, 0);
        const revenueGrowth = lastMonthRevenue > 0
            ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
            : 0;
        // ===== ORDERS STATS =====
        const totalOrders = allOrders.length;
        const pendingOrders = allOrders.filter((o) => o.status === "pending").length;
        const processingOrders = allOrders.filter((o) => o.status === "processing").length;
        const shippedOrders = allOrders.filter((o) => o.status === "shipped").length;
        const deliveredOrders = allOrders.filter((o) => o.status === "delivered").length;
        const cancelledOrders = allOrders.filter((o) => o.status === "cancelled").length;
        // Recent orders (last 10)
        const recentOrders = await order_model_1.default.find()
            .sort({ created_date: -1 })
            .limit(10)
            .select("order_number status total created_date items billingInfo payment_method")
            .lean();
        const formattedRecentOrders = recentOrders.map((order) => ({
            id: order._id,
            order_number: order.order_number,
            customer_name: order.billingInfo?.recipient_name || "N/A",
            customer_phone: order.billingInfo?.recipient_phone || "N/A",
            status: order.status,
            total: order.total,
            items_count: order.items?.length || 0,
            payment_method: order.payment_method,
            created_date: order.created_date,
        }));
        // ===== PRODUCTS STATS =====
        const allProducts = await product_model_1.Product.find({ deleted: false }).lean();
        const totalProducts = allProducts.length;
        const publishedProducts = allProducts.filter((p) => p.status === "published").length;
        const draftProducts = allProducts.filter((p) => p.status === "draft").length;
        // Low stock and out of stock
        let lowStockCount = 0;
        let outOfStockCount = 0;
        allProducts.forEach((product) => {
            product.variants?.forEach((variant) => {
                if (variant.stock === 0) {
                    outOfStockCount++;
                }
                else if (variant.stock < 10) {
                    lowStockCount++;
                }
            });
        });
        // Top selling products
        const topSellingProducts = await product_model_1.Product.find({ deleted: false })
            .sort({ "metrics.sold_count": -1 })
            .limit(10)
            .select("name slug metrics variants image")
            .populate("category_id", "name slug")
            .lean();
        const formattedTopProducts = topSellingProducts.map((product) => ({
            id: product._id,
            name: product.name,
            slug: product.slug,
            image: product.image,
            category: product.category_id,
            sold_count: product.metrics?.sold_count || 0,
            views: product.metrics?.views || 0,
            rating: product.metrics?.rating_avg || 0,
            price: product.variants?.[0]?.sale_price ||
                product.variants?.[0]?.price ||
                0,
            stock: product.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0,
        }));
        // ===== USERS STATS =====
        const allUsers = await user_model_1.default.find().lean();
        const totalUsers = allUsers.length;
        const activeUsers = allUsers.filter((u) => u.is_active).length;
        const inactiveUsers = totalUsers - activeUsers;
        const customerUsers = allUsers.filter((u) => u.role === "customer").length;
        const adminUsers = allUsers.filter((u) => u.role === "admin").length;
        const newUsersThisMonth = allUsers.filter((u) => {
            const createdDate = u.created_date
                ? new Date(typeof u.created_date === "string"
                    ? u.created_date
                    : u.created_date || u.created_date)
                : new Date(0);
            return createdDate >= startOfMonth;
        }).length;
        // ===== BUILD RESPONSE =====
        const stats = {
            revenue: {
                total: totalRevenue,
                today: todayRevenue,
                thisMonth: thisMonthRevenue,
                growth: revenueGrowth,
            },
            orders: {
                total: totalOrders,
                pending: pendingOrders,
                processing: processingOrders,
                shipped: shippedOrders,
                delivered: deliveredOrders,
                cancelled: cancelledOrders,
                recentOrders: formattedRecentOrders,
            },
            products: {
                total: totalProducts,
                published: publishedProducts,
                draft: draftProducts,
                lowStock: lowStockCount,
                outOfStock: outOfStockCount,
                topSelling: formattedTopProducts,
            },
            users: {
                total: totalUsers,
                active: activeUsers,
                inactive: inactiveUsers,
                customers: customerUsers,
                admins: adminUsers,
                newThisMonth: newUsersThisMonth,
            },
        };
        res.status(200).json({
            success: true,
            timeRange,
            data: stats,
        });
    }
    catch (error) {
        console.error("Error fetching dashboard stats:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Lỗi server khi lấy thống kê dashboard",
        });
    }
};
exports.getDashboardStats = getDashboardStats;
// Export thêm các helper functions nếu cần
const getDashboardChartData = async (req, res) => {
    try {
        const { type, range } = req.query;
        // Implement chart data logic based on type (revenue, orders, users)
        // This can be extended based on frontend chart requirements
        res.status(200).json({
            success: true,
            message: "Chart data endpoint - to be implemented",
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getDashboardChartData = getDashboardChartData;
