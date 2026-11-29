import pool from "@/config/db.js";

interface CreateBookingPayload {
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
}

//create booking
const createBooking = async (payload: CreateBookingPayload) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [payload.event_id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new Error("Event not found");
    }

    if (event.organizer_id === payload.attendee_id) {
      throw new Error("Organizers cannot book their own events");
    }

    if (new Date(event.date) <= new Date()) {
      throw new Error("Cannot book a past event");
    }

    if (payload.tickets_booked <= 0) {
      throw new Error("Tickets must be greater than zero");
    }

    if (event.available_seats < payload.tickets_booked) {
      throw new Error("Not enough available seats");
    }

    const totalPrice = Number(event.price) * payload.tickets_booked;

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = NOW()
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id],
    );

    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *`,
      [
        payload.event_id,
        payload.attendee_id,
        payload.tickets_booked,
        totalPrice,
      ],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

///get my booking 
const getMyBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `
    SELECT
      b.*,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
    `,
    [attendeeId],
  );

  return result.rows;
};

//cancle booking
const cancelBooking = async (id: number, attendeeId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `SELECT b.*, e.date
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.id = $1
       FOR UPDATE OF b, e`,
      [id],
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.attendee_id !== attendeeId) {
      throw new Error("You are not authorized to cancel this booking");
    }

    if (booking.status === "cancelled") {
      throw new Error("Booking already cancelled");
    }

    if (new Date(booking.date) <= new Date()) {
      throw new Error("Cannot cancel booking for a past event");
    }

    await client.query(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1`,
      [id],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return { ...booking, status: "cancelled" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingRepository = {
    createBooking,
    getMyBookings,
    cancelBooking,
};