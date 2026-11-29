import type { Request, Response } from "express";
import { bookingService } from "@/modules/booking/booking.service.js";

const createBooking = async (req: Request, res: Response) => {
  try {
    const attendeeId = req.user!.id;

    const booking = await bookingService.createBooking(req.body, attendeeId);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Booking creation failed";

    const statusCode =
      message === "Event not found"
        ? 404
        : message === "Organizers cannot book their own events"
          ? 403
          : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

const getMyBookings = async (req: Request, res: Response) => {
  try {
    const attendeeId = req.user!.id;

    const bookings = await bookingService.getMyBookings(attendeeId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve bookings",
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const attendeeId = req.user!.id;

    const booking = await bookingService.cancelBooking(id, attendeeId);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Booking cancellation failed";

    const statusCode =
      message === "Booking not found"
        ? 404
        : message === "You are not authorized to cancel this booking"
          ? 403
          : message === "Booking already cancelled"
            ? 409
            : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking,
};
