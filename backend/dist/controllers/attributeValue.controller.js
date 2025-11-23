"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.index = void 0;
const attribute_model_1 = require("../models/attribute.model");
const index = async (req, res) => {
    try {
        const attributes = await attribute_model_1.AttributeValue.find();
        res.json(attributes);
    }
    catch (error) {
        console.error("Error fetching attributes:", error);
        res.status(500).json({
            message: "Lỗi khi lấy danh sách thuộc tính",
            error,
        });
    }
};
exports.index = index;
