import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import { formatDate } from "../utils/format-date";

function AdminPage() {
  const { events, loading, error, deleteEvent } = useEvents();
  const { user } = useAuth();
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deleting = useRef(false);

  async function handleDelete(id: string, title: string) {
    if (deleting.current || !window.confirm(`${title} silinsin mi?`)) return;
    deleting.current = true;
    setDeletingId(id);
    setDeleteError("");
    try {
      await deleteEvent(id);
    } catch (reason) {
      setDeleteError(getErrorMessage(reason));
    } finally {
      deleting.current = false;
      setDeletingId(null);
    }
  }

  return (
    <section>
      <p className="admin-yeni">
        <Link className="button-link" to="/admin/new">
          + Yeni etkinlik
        </Link>
      </p>

      {deleteError && <p className="hata-metni" role="alert">{deleteError}</p>}
      {loading && <p role="status">Yükleniyor…</p>}
      {!loading && error && <p className="hata-metni" role="alert">{error}</p>}
      {!loading && !error && events.length === 0 && <p>Henüz etkinlik yok.</p>}
      {!loading && !error && events.length > 0 && <table className="tablo">
        <thead>
          <tr>
            <th>Etkinlik</th>
            <th>Tarih</th>
            <th>Kategori</th>
            <th>İşlemler</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event._id}>
              <td data-baslik="Etkinlik">{event.title}</td>
              <td data-baslik="Tarih">{formatDate(event.date)}</td>
              <td data-baslik="Kategori">{event.category}</td>
              <td className="islemler" data-baslik="İşlemler">
                {event.owner === user?._id && user && <>
                <Link
                  className="button-link button-kucuk"
                  to={`/admin/${event._id}/edit`}
                >
                  Düzenle
                </Link>
                <button
                  className="button-sil button-kucuk"
                  type="button"
                  onClick={() => handleDelete(event._id, event.title)}
                  disabled={deletingId !== null}
                >
                  {deletingId === event._id ? "Siliniyor…" : "Sil"}
                </button>
                </>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>}
    </section>
  );
}

export default AdminPage;
