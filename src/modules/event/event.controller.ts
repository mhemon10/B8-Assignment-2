import type { Request, Response } from "express";
import { eventService } from "@/modules/event/event.service.js";

const createEvent = async (req: Request, res: Response) => {
  try {
    const organizerId = req.user!.id;

    const event = await eventService.createEvent(req.body, organizerId);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Event creation failed",
    });
  }
};

export const eventController = {
  createEvent,
};
