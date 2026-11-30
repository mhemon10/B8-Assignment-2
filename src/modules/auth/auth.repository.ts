import pool from "@/config/db.js";
import AppError from "@/utils/AppError.js";

interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

// Create User
const createUser = async (payload: CreateUserPayload) => {
  const { name, email, password, role } = payload;

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at`,
      [name, email, password, role],
    );

    return result.rows[0];
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError("Email already exists", 409);
    }

    throw error;
  }
};

// Find User By Email
const findUserByEmail = async (email: string) => {
  const result = await pool.query(
    `SELECT id, name, email, password, role, created_at
     FROM users
     WHERE email = $1`,
    [email],
  );

  return result.rows[0];
};

export const authRepository = {
  createUser,
  findUserByEmail,
};
