import { eventRepository } from "@/modules/event/event.repository.js";
import AppError from "@/utils/AppError.js";

interface CreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

const createEvent = async (
  payload: CreateEventPayload,
  organizerId: number,
) => {
  // Check event date
  const eventDate = new Date(payload.date);

  if (Number.isNaN(eventDate.getTime())) {
    throw new Error("Invalid event date");
  }

  if (eventDate <= new Date()) {
    throw new AppError("Event date must be in the future", 400);
  }

  // Check total seats
  if (payload.total_seats <= 0) {
    throw new AppError("Total seats must be greater than zero", 400);
  }

  // Check price
  if (payload.price < 0) {
    throw new AppError("Price cannot be negative", 400);
  }

  // Create event
  const event = await eventRepository.createEvent({
    ...payload,
    organizer_id: organizerId,
  });

  return event;
};

//search all event
const getAllEvents = async (search?: string) => {
  const events = await eventRepository.getAllEvents(search);

  return events;
};

//single event search
const getSingleEvent = async (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  const event = await eventRepository.getSingleEvent(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
};

interface UpdateEventPayload {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

// service layer
const updateEvent = async (
  id: number,
  organizerId: number,
  payload: UpdateEventPayload,
) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  if (Object.keys(payload).length === 0) {
    throw new AppError("No fields provided for update", 400);
  }

  const event = await eventRepository.getSingleEvent(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError("You are not authorized to update this event", 403);
  }

  if (payload.total_seats !== undefined && payload.total_seats <= 0) {
    throw new AppError("Total seats must be greater than zero", 400);
  }

  if (payload.price !== undefined && payload.price < 0) {
    throw new AppError("Price cannot be negative", 400);
  }

  if (payload.date !== undefined) {
    const eventDate = new Date(payload.date);

    if (Number.isNaN(eventDate.getTime())) {
      throw new AppError("Invalid event date", 400);
    }
  }

  return eventRepository.updateEvent(id, payload);
};

const deleteEvent = async (id: number, organizerId: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  const event = await eventRepository.getSingleEvent(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError("You are not authorized to delete this event", 403);
  }

  return eventRepository.deleteEvent(id);
};


export const eventService = {
  createEvent,
  getAllEvents,
    getSingleEvent,
    updateEvent,
  deleteEvent,
};
