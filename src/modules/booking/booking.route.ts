import { Router } from "express";
import { bookingController } from "@/modules/booking/booking.controller.js";
import { authenticate } from "@/middleware/auth.middleware.js";

const router = Router();

router.post("/", authenticate, bookingController.createBooking);

router.get("/my-bookings", authenticate, bookingController.getMyBookings);

export default router;
