import type { Request, Response } from "express";
import { authService } from "./auth.service.js";

const signupUser = async (req: Request, res: Response) => {
  try {
    const user = await authService.signupUser(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Signup failed",
    });
  }
};

export const authController = {
  signupUser,
};
