import { Router } from "express";
import { authController } from "./auth.controller.js";
import catchAsync from "@/utils/catchAsync.js";

const router = Router();

router.post("/signup", catchAsync(authController.signupUser));
router.post("/login", catchAsync(authController.loginUser));

export default router;
