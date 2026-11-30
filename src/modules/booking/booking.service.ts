import { bookingRepository } from "@/modules/booking/booking.repository.js";
import AppError from "@/utils/AppError.js";

interface CreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}

const createBooking = async (
  payload: CreateBookingPayload,
  attendeeId: number,
) => {
  if (!Number.isInteger(payload.event_id) || payload.event_id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  if (
    !Number.isInteger(payload.tickets_booked) ||
    payload.tickets_booked <= 0
  ) {
    throw new AppError("Invalid ticket quantity", 400);
  }

  return bookingRepository.createBooking({
    ...payload,
    attendee_id: attendeeId,
  });
};
//get booking
const getMyBookings = async (attendeeId: number) => {
  return bookingRepository.getMyBookings(attendeeId);
};

//cancle booking
const cancelBooking = async (id: number, attendeeId: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid booking ID", 400);
  }

  return bookingRepository.cancelBooking(id, attendeeId);
};

export const bookingService = {
    createBooking,
    getMyBookings,
    cancelBooking,
};
