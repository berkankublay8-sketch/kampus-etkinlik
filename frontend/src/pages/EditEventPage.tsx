import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getEventById } from "../api/event-service";
import { useAuth } from "../context/AuthContext";
import { useApiResource } from "../hooks/useApiResource";
import EventForm from "../components/forms/EventForm";
import { useEvents } from "../context/EventsContext";
import type { EventFormData } from "../types/campus-event";
import { toInputDate } from "../utils/format-date";

function EditEventPage() {
  const { id = "" } = useParams();
  const { updateEvent } = useEvents();
  const { user } = useAuth();
  const navigate = useNavigate();
  const load = useCallback((signal: AbortSignal) => getEventById(id, signal), [id]);
  const { data: event, loading, error } = useApiResource(load);
  if (loading) return <p role="status">Yükleniyor…</p>;
  if (!event) return <p className="hata-metni" role="alert">{error}</p>;
  if (event.owner !== user?._id) return <p className="hata-metni" role="alert">Bu etkinlik size ait değil.</p>;

  const initialData: EventFormData = {
    title: event.title,
    category: event.category,
    date: toInputDate(event.date),
    time: event.time,
    location: event.location,
    capacity: String(event.capacity),
    description: event.description,
  };

  return (
    <section>
      <EventForm
        key={event._id}
        initialData={initialData}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </section>
  );
}

export default EditEventPage;
