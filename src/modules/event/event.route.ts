import { Router } from "express";
import { eventController } from "@/modules/event/event.controller.js";
import { authenticate, authorizeRole } from "@/middleware/auth.middleware.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizeRole("organizer"),
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

export default router;
