import { Router } from "express";
import passport from "../config/passport";
import {
   googleCallback,
   facebookCallback,
   getCurrentUser,
   logout,
   loginUser,
   loginAuthMe,
} from "../controllers/auth.controller";
const router = Router();
router.get(
   "/google",
   passport.authenticate("google", {
      scope: ["profile", "email"],
      prompt: "select_account",
   })
);
router.get(
   "/google/callback",
   passport.authenticate("google", {
      failureRedirect: "/auth/login",
   }),
   googleCallback
);
router.get(
   "/facebook",
   passport.authenticate("facebook", {
      scope: ["public_profile"],
   })
);
router.get(
   "/facebook/callback",
   passport.authenticate("facebook", {
      failureRedirect: "/auth/login",
   }),
   facebookCallback
);
router.post("/logout", logout);
// [POST] /api/v1/users/login
router.post("/login", loginUser);
// [POST] /api/v1/auth/me
router.get("/me", loginAuthMe);

export default router;
