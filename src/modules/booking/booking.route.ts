import { Router } from "express";
import { bookingController } from "@/modules/booking/booking.controller.js";
import { authenticate } from "@/middleware/auth.middleware.js";
import catchAsync from "@/utils/catchAsync.js";
const router = Router();

router.post("/", authenticate, catchAsync(bookingController.createBooking));

router.get("/my-bookings", authenticate,catchAsync(bookingController.getMyBookings));

router.patch("/:id/cancel",authenticate,catchAsync(bookingController.cancelBooking));

export default router;
