import { Router } from "express";
import { eventController } from "@/modules/event/event.controller.js";
import { authenticate, authorizeRole } from "@/middleware/auth.middleware.js";
import catchAsync from "@/utils/catchAsync.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizeRole("organizer"),
  catchAsync(eventController.createEvent),
);

router.get("/", catchAsync(eventController.getAllEvents));
router.get("/:id", catchAsync(eventController.getSingleEvent));

router.patch(
  "/:id",
  authenticate,
  authorizeRole("organizer"),
  catchAsync(eventController.updateEvent),
);

router.delete(
  "/:id",
  authenticate,
  authorizeRole("organizer"),
  catchAsync(eventController.deleteEvent),
);

export default router;
