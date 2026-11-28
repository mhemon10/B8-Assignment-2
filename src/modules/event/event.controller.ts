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


const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    const event = await eventService.getSingleEvent(id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve event";

    const statusCode = message === "Event not found" ? 404 : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const organizerId = req.user!.id;

    const event = await eventService.updateEvent(id, organizerId, req.body);

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Event update failed";

    const statusCode =
      message === "Event not found"
        ? 404
        : message === "You are not authorized to update this event"
          ? 403
          : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

//delete event
const deleteEvent = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const organizerId = req.user!.id;

    await eventService.deleteEvent(id, organizerId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Event deletion failed";

    const statusCode =
      message === "Event not found"
        ? 404
        : message === "You are not authorized to delete this event"
          ? 403
          : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
};
