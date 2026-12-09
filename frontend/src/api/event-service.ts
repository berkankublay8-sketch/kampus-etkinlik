import { client } from "./client";
import type { CampusEvent, Category, EventPayload } from "../types/campus-event";

export async function getEvents(
  filters: { search?: string; category?: Category | "" } = {},
  signal?: AbortSignal,
) {
  const params = { search: filters.search?.trim() || undefined, category: filters.category || undefined };
  return (await client.get<CampusEvent[]>("/events", { params, signal })).data;
}

export async function getUpcomingEvents(signal?: AbortSignal) {
  return (await client.get<CampusEvent[]>("/events/upcoming", { signal })).data;
}

export async function getEventById(id: string, signal?: AbortSignal) {
  return (await client.get<CampusEvent>(`/events/${encodeURIComponent(id)}`, { signal })).data;
}

export async function createEvent(data: EventPayload) {
  return (await client.post<CampusEvent>("/events", data)).data;
}

export async function updateEvent(id: string, data: EventPayload) {
  return (await client.patch<CampusEvent>(`/events/${encodeURIComponent(id)}`, data)).data;
}

export async function deleteEvent(id: string) {
  await client.delete(`/events/${encodeURIComponent(id)}`);
}
