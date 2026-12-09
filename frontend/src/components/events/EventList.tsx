import type { CampusEvent } from "../../types/campus-event";
import EventCard from "./EventCard";

interface EventListProps {
  events: CampusEvent[];
  emptyText?: string;
  loading?: boolean;
  error?: string;
}

function EventList({ events, emptyText = "Henüz etkinlik yok.", loading, error }: EventListProps) {
  if (loading) return <p role="status">Yükleniyor…</p>;
  if (error) return <p className="hata-metni" role="alert">{error}</p>;

  if (events.length === 0) {
    return <p className="sonuc">{emptyText}</p>;
  }

  return (
    <div className="etkinlik-grid">
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </div>
  );
}

export default EventList;
