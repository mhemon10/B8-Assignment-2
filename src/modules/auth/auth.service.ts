import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { authRepository } from "@/modules/auth/auth.repository.js";
import AppError from "@/utils/AppError.js";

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

// Signup User
const signupUser = async (payload: SignupPayload) => {
  const existingUser = await authRepository.findUserByEmail(payload.email);

  if (existingUser) {
    throw new AppError("Email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const user = await authRepository.createUser({
    ...payload,
    password: hashedPassword,
    role: payload.role ?? "attendee",
  });

  return user;
};

// Login User
const loginUser = async (payload: LoginPayload) => {
  const user = await authRepository.findUserByEmail(payload.email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new AppError("Invalid email or password", 401);
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new AppError("JWT_SECRET is missing", 500);
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";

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
