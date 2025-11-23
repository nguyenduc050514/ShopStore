"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.index = void 0;
const product_model_1 = require("../models/product.model");
const index = async (req, res) => {
    try {
        const flags = await product_model_1.Flag.find();
        res.json(flags);
    }
    catch (error) {
        console.error("Error fetching flags:", error);
        res.status(500).json({
            message: "Lỗi khi lấy danh sách thuộc tính",
            error,
        });
    }
};
exports.index = index;
