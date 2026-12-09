import { useCallback, useState } from "react";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent, Category } from "../types/campus-event";
import { getEvents } from "../api/event-service";
import { useApiResource } from "../hooks/useApiResource";

function Results({ events, loading, error }: { events: CampusEvent[]; loading: boolean; error?: string }) {
  return (
    <>
      {!loading && !error && events.length > 0 && <p className="sonuc">{events.length} etkinlik listeleniyor.</p>}
      <EventList events={events} loading={loading} error={error} />
    </>
  );
}

function FilteredResults({ search, category }: { search: string; category: Category | "" }) {
  const load = useCallback((signal: AbortSignal) => getEvents({ search, category }, signal), [search, category]);
  const { data, loading, error } = useApiResource(load);
  return <Results events={data ?? []} loading={loading} error={error} />;
}

function EventsPage() {
  const { events, loading, error } = useEvents();
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [filterChanged, setFilterChanged] = useState(false);

  const search = searchText.trim();

  return (
    <section>
      <EventFilter
        searchText={searchText}
        category={category}
        onSearchChange={(value) => {
          setSearchText(value);
          setFilterChanged(true);
        }}
        onCategoryChange={(value) => {
          setCategory(value);
          setFilterChanged(true);
        }}
      />
      {filterChanged ? (
        <FilteredResults search={search} category={category} />
      ) : (
        <Results events={events} loading={loading} error={error} />
      )}
    </section>
  );
}

export default EventsPage;
