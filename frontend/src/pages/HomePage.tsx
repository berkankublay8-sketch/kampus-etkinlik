import { Link } from "react-router-dom";
import EventList from "../components/events/EventList";
import { getUpcomingEvents } from "../api/event-service";
import { useApiResource } from "../hooks/useApiResource";

function HomePage() {
  const { data, loading, error } = useApiResource(getUpcomingEvents);

  return (
    <>
      <section className="yaklasanlar" aria-labelledby="yaklasan-baslik">
        <h2 id="yaklasan-baslik">Yaklaşan Etkinlikler</h2>
        <EventList events={data?.slice(0, 2) ?? []} loading={loading} error={error} />
      </section>
      <p><Link className="button-link" to="/events">Tüm etkinlikleri gör</Link></p>
    </>
  );
}

export default HomePage;
