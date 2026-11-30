import type { Request, Response } from "express";
import { bookingService } from "@/modules/booking/booking.service.js";
import sendResponse from "@/utils/sendResponse.js";

const createBooking = async (req: Request, res: Response) => {
  const attendeeId = req.user!.id;

  const booking = await bookingService.createBooking(req.body, attendeeId);

  sendResponse(res, 201, {
    success: true,
    message: "Booking created successfully",
    data: booking,
  });
};

const getMyBookings = async (req: Request, res: Response) => {
  const attendeeId = req.user!.id;

  const bookings = await bookingService.getMyBookings(attendeeId);

  sendResponse(res, 200, {
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

const cancelBooking = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const attendeeId = req.user!.id;

  const booking = await bookingService.cancelBooking(id, attendeeId);

 sendResponse(res, 200, {
   success: true,
   message: "Booking cancelled successfully",
   data: booking,
 });
};

export const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking,
};
