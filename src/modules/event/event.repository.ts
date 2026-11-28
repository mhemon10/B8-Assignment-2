import pool from "@/config/db.js";

interface CreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
  organizer_id: number;
}
//even create 
const createEvent = async (payload: CreateEventPayload) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

// get all event function
const getAllEvents = async (search?: string) => {
  let query = `
    SELECT
      e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
    FROM events e
    JOIN users u ON e.organizer_id = u.id
  `;

  const values: string[] = [];

  if (search) {
    query += `
      WHERE e.title ILIKE $1
      OR e.description ILIKE $1
    `;
    values.push(`%${search}%`);
  }

  query += ` ORDER BY e.created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};

//single event function
const getSingleEvent = async (id: number) => {
  const result = await pool.query(
    `
    SELECT
      e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
    [id],
  );

  return result.rows[0];
};


export const eventRepository = {
  createEvent,
  getAllEvents,
  getSingleEvent,
};
