import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { authRepository } from "@/modules/auth/auth.repository.js";

interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}

interface LoginPayload {
  email: string;
  password: string;
}

const signupUser = async (payload: SignupPayload) => {
  // Check duplicate email
  const existingUser = await authRepository.findUserByEmail(payload.email);

  if (existingUser) {
    throw new Error("Email already exists");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(payload.password, 10);

  // Create user
  const user = await authRepository.createUser({
    ...payload,
    password: hashedPassword,
    role: payload.role ?? "attendee",
  });

  return user;
};

const loginUser = async (payload: LoginPayload) => {
  // Find user by email
  const user = await authRepository.findUserByEmail(payload.email);

  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Compare password
  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new Error("Invalid email or password");
  }

  // Check JWT secret
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing");
  }

  // Set token expiration
  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";

  // Generate JWT token
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    secret,
    {
      expiresIn: expiresIn as `${number}${"s" | "m" | "h" | "d"}`,
    },
  );

  // Return token and user information
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signupUser,
  loginUser,
};
