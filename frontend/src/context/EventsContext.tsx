import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import * as service from "../api/event-service";
import { getErrorMessage } from "../api/client";
import type { CampusEvent, EventFormData, EventPayload } from "../types/campus-event";
import { fromInputDate, toInputDate } from "../utils/format-date";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  addEvent: (data: EventFormData) => Promise<void>;
  updateEvent: (id: string, data: EventFormData) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

function toEventPayload(data: EventFormData): EventPayload {
  if (!data.category) throw new Error("Bir kategori seçin.");
  return {
    title: data.title.trim(),
    category: data.category,
    date: fromInputDate(data.date),
    time: data.time,
    location: data.location.trim(),
    capacity: Number(data.capacity),
    description: data.description.trim(),
  };
}

function applyChange(events: CampusEvent[], id: string, event: CampusEvent | null) {
  const result = events.filter((item) => item._id !== id);
  if (event) result.push(event);
  return result.sort((left, right) => toInputDate(left.date).localeCompare(toInputDate(right.date)));
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // A write can finish while the initial list is still on its way.
  const pendingChanges = useRef<Map<string, CampusEvent | null> | null>(new Map());

  useEffect(() => {
    const controller = new AbortController();
    service.getEvents({}, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        for (const [id, event] of pendingChanges.current ?? []) items = applyChange(items, id, event);
        setEvents(items);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(reason));
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        pendingChanges.current = null;
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  function recordChange(id: string, event: CampusEvent | null) {
    pendingChanges.current?.set(id, event);
    setEvents((current) => applyChange(current, id, event));
  }

  async function addEvent(data: EventFormData) {
    const event = await service.createEvent(toEventPayload(data));
    recordChange(event._id, event);
  }

  async function updateEvent(id: string, data: EventFormData) {
    const event = await service.updateEvent(id, toEventPayload(data));
    recordChange(id, event);
  }

  async function deleteEvent(id: string) {
    await service.deleteEvent(id);
    recordChange(id, null);
  }

  return (
    <EventsContext.Provider value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const value = useContext(EventsContext);
  if (!value) throw new Error("EventsProvider yok");
  return value;
}
