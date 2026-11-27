import bcrypt from "bcrypt";
import { authRepository } from "./auth.repository.js";

interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}

const signupUser = async (payload: SignupPayload) => {
  //Check duplicate email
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

export const authService = {
  signupUser,
};
