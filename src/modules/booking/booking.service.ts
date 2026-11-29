import { bookingRepository } from "@/modules/booking/booking.repository.js";

interface CreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}

const createBooking = async (
  payload: CreateBookingPayload,
  attendeeId: number,
) => {
  if (!Number.isInteger(payload.event_id) || payload.event_id <= 0) {
    throw new Error("Invalid event ID");
  }

  if (
    !Number.isInteger(payload.tickets_booked) ||
    payload.tickets_booked <= 0
  ) {
    throw new Error("Tickets must be greater than zero");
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
    throw new Error("Invalid booking ID");
  }

  return bookingRepository.cancelBooking(id, attendeeId);
};

export const bookingService = {
    createBooking,
    getMyBookings,
    cancelBooking,
};
