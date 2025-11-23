"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const passport_1 = __importDefault(require("../config/passport"));
const auth_controller_1 = require("../controllers/auth.controller");
const router = (0, express_1.Router)();
router.get("/google", passport_1.default.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account",
}));
router.get("/google/callback", passport_1.default.authenticate("google", {
    failureRedirect: "/auth/login",
}), auth_controller_1.googleCallback);
router.get("/facebook", passport_1.default.authenticate("facebook", {
    scope: ["public_profile"],
}));
router.get("/facebook/callback", passport_1.default.authenticate("facebook", {
    failureRedirect: "/auth/login",
}), auth_controller_1.facebookCallback);
router.post("/logout", auth_controller_1.logout);
// [POST] /api/v1/users/login
router.post("/login", auth_controller_1.loginUser);
// [POST] /api/v1/auth/me
router.get("/me", auth_controller_1.loginAuthMe);
exports.default = router;
