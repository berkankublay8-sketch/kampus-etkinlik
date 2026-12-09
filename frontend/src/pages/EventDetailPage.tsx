import { useCallback } from "react";
import { useParams } from "react-router-dom";
import EventDetail from "../components/events/EventDetail";
import PageLayout from "../components/layout/PageLayout";
import { getEventById } from "../api/event-service";
import { useApiResource } from "../hooks/useApiResource";
import { useAuth } from "../context/AuthContext";

function EventDetailPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const load = useCallback((signal: AbortSignal) => getEventById(id, signal), [id]);
  const { data: event, loading, error } = useApiResource(load);

  return (
    <PageLayout header={event ? { title: event.title } : undefined}>
      {loading ? (
        <p role="status">Yükleniyor…</p>
      ) : event ? (
        <EventDetail event={event} canEdit={Boolean(user && user._id === event.owner)} />
      ) : (
        <p className="hata-metni" role="alert">{error}</p>
      )}
    </PageLayout>
  );
}

export default EventDetailPage;
