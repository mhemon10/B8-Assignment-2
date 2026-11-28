import type { Request, Response } from "express";
import { authService } from "@/modules/auth/auth.service.js";


// signup controler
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


//login controllers
const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUser(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error instanceof Error ? error.message : "Login failed",
    });
  }
};

export const authController = {
  signupUser,
  loginUser,
};
