import { eventRepository } from "@/modules/event/event.repository.js";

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
    throw new Error("Event date must be in the future");
  }

  // Check total seats
  if (payload.total_seats <= 0) {
    throw new Error("Total seats must be greater than zero");
  }

  // Check price
  if (payload.price < 0) {
    throw new Error("Price cannot be negative");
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
    throw new Error("Invalid event ID");
  }

  const event = await eventRepository.getSingleEvent(id);

  if (!event) {
    throw new Error("Event not found");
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
  if (Object.keys(payload).length === 0) {
    throw new Error("No fields provided for update");
  }

  const event = await eventRepository.getSingleEvent(id);

  if (!event) {
    throw new Error("Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new Error("You are not authorized to update this event");
  }

  if (payload.total_seats !== undefined && payload.total_seats <= 0) {
    throw new Error("Total seats must be greater than zero");
  }

  if (payload.price !== undefined && payload.price < 0) {
    throw new Error("Price cannot be negative");
  }

  if (payload.date !== undefined) {
    const eventDate = new Date(payload.date);

    if (Number.isNaN(eventDate.getTime())) {
      throw new Error("Invalid event date");
    }
  }

  return eventRepository.updateEvent(id, payload);
};

const deleteEvent = async (id: number, organizerId: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Invalid event ID");
  }

  const event = await eventRepository.getSingleEvent(id);

  if (!event) {
    throw new Error("Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new Error("You are not authorized to delete this event");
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
