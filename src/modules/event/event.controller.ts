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

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const search = req.query.search as string | undefined;

    const events = await eventService.getAllEvents(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to retrieve events",
    });
  }
};

export const eventController = {
    createEvent,
    getAllEvents,
};
