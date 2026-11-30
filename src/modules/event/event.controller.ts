import type { Request, Response } from "express";
import { eventService } from "@/modules/event/event.service.js";
import sendResponse from "@/utils/sendResponse.js";

const createEvent = async (req: Request, res: Response) => {
  const organizerId = req.user!.id;

  const event = await eventService.createEvent(req.body, organizerId);

sendResponse(res, 201, {
  success: true,
  message: "Event created successfully",
  data: event,
});
};

const getAllEvents = async (req: Request, res: Response) => {
  const search = req.query.search as string | undefined;

  const events = await eventService.getAllEvents(search);

 sendResponse(res, 200, {
   success: true,
   message: "Events retrieved successfully",
   data: events,
 });
};


const getSingleEvent = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const event = await eventService.getSingleEvent(id);

  sendResponse(res, 200, {
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

const updateEvent = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const organizerId = req.user!.id;

  const event = await eventService.updateEvent(id, organizerId, req.body);

  sendResponse(res, 200, {
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};

//delete event
const deleteEvent = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const organizerId = req.user!.id;

  await eventService.deleteEvent(id, organizerId);

 sendResponse(res, 200, {
   success: true,
   message: "Event deleted successfully",
   data: null,
 });
};

export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
};
