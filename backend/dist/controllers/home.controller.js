"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHomeData = void 0;
const product_model_1 = require("../models/product.model");
const category_model_1 = require("../models/category.model");
const getHomeData = async (req, res) => {
    try {
        const { limit = 6, categoryLimit = 10 } = req.query;
        const productLimit = parseInt(limit) || 6;
        const catLimit = parseInt(categoryLimit) || 10;
        const populateOptions = [
            {
                path: "category_id",
                select: "name slug description image",
            },
            {
                path: "variants.attributes.attribute_id",
                select: "name slug",
                model: "Attribute",
            },
            {
                path: "variants.attributes.value_id",
                select: "value slug",
                model: "AttributeValue",
            },
            {
                path: "flags._id",
                select: "name label slug icon is_active color",
                model: "Flag",
            },
        ];
        const [featured, newArrivals, bestSellers, categories] = await Promise.all([
            // Featured products
            product_model_1.Product.find({ is_featured: true, deleted: false })
                .populate(populateOptions)
                .sort({ createdAt: -1 })
                .limit(productLimit)
                .lean(),
            // New arrivals
            product_model_1.Product.find({ deleted: false })
                .populate(populateOptions)
                .sort({ createdAt: -1 })
                .limit(productLimit)
                .lean(),
            // Best sellers
            product_model_1.Product.find({ deleted: false })
                .populate(populateOptions)
                .sort({ "metrics.sold_count": -1 })
                .limit(productLimit)
                .lean(),
            // Categories
            category_model_1.Category.find()
                .select("_id name slug image createdAt updatedAt")
                .limit(catLimit)
                .sort({ createdAt: -1 })
                .lean(),
        ]);
        const formattedCategories = categories.map((cat) => ({
            id: cat._id,
            name: cat.name,
            slug: cat.slug,
            image: cat.image,
            createdAt: cat.createdAt,
            updatedAt: cat.updatedAt,
        }));
        res.status(200).json({
            status: "success",
            data: {
                featured: {
                    title: "Sản phẩm nổi bật",
                    description: "Đừng bỏ lỡ các ưu đãi hiện tại cho đến cuối tháng",
                    products: featured,
                },
                newArrivals: {
                    title: "Hàng mới về",
                    products: newArrivals,
                },
                bestSellers: {
                    title: "Bán chạy nhất",
                    products: bestSellers,
                },
                categories: {
                    title: "Danh mục",
                    data: formattedCategories,
                },
            },
        });
    }
    catch (error) {
        console.error("Error fetching home data:", error);
        res.status(500).json({
            status: "error",
            message: "Internal server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getHomeData = getHomeData;
