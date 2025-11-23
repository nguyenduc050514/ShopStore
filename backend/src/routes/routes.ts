import { Application } from "express";
import apiRouter from "./apis/index.routes";
import authRoutes from "./auth.routes";

const router = (app: Application) => {
   app.use("/api/v1/auth", authRoutes);
   app.use("/api/v1", apiRouter);
};
export default router;
