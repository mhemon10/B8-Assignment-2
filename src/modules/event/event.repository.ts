import pool from "@/config/db.js";
import type { PoolClient } from "pg";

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


//update events
interface UpdateEventPayload {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
};

const updateEvent = async (id: number, payload: UpdateEventPayload) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new Error("Event not found");
    }

    let availableSeats = event.available_seats;

    if (payload.total_seats !== undefined) {
      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );

      const soldSeats = Number(bookingResult.rows[0].sold);

      if (payload.total_seats < soldSeats) {
        throw new Error("Total seats cannot be less than booked seats");
      }

      availableSeats = payload.total_seats - soldSeats;
    }

    const updatedEvent = {
      ...event,
      ...payload,
      available_seats: availableSeats,
    };

    const result = await client.query(
      `UPDATE events SET
        title = $1,
        description = $2,
        category = $3,
        date = $4,
        location = $5,
        total_seats = $6,
        available_seats = $7,
        price = $8,
        updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [
        updatedEvent.title,
        updatedEvent.description,
        updatedEvent.category,
        updatedEvent.date,
        updatedEvent.location,
        updatedEvent.total_seats,
        updatedEvent.available_seats,
        updatedEvent.price,
        id,
      ],
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEvent = async (id: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new Error("Event not found");
    }

    const bookingResult = await client.query(
      `SELECT id FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'
       LIMIT 1`,
      [id],
    );

    if (bookingResult.rows.length > 0) {
      throw new Error("Cannot delete event with confirmed bookings");
    }

    await client.query(`DELETE FROM events WHERE id = $1`, [id]);

    await client.query("COMMIT");

    return event;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


export const eventRepository = {
  createEvent,
  getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
  
};
