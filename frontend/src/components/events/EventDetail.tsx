import { Link } from "react-router-dom";
import type { CampusEvent } from "../../types/campus-event";
import { formatDate } from "../../utils/format-date";

interface EventDetailProps {
  event: CampusEvent;
  canEdit: boolean;
}

function EventDetail({ event, canEdit }: EventDetailProps) {
  return (
    <>
        <section className="etkinlik-kunye">
          <h2>Etkinlik Künyesi</h2>
          <dl>
            <dt>Tarih</dt>
            <dd>{formatDate(event.date)}, {event.time}</dd>
            <dt>Yer</dt>
            <dd>{event.location}</dd>
            <dt>Kategori</dt>
            <dd>{event.category}</dd>
            <dt>Kontenjan</dt>
            <dd>{event.capacity} kişi</dd>
          </dl>
        </section>

      <section>
        <h2>Açıklama</h2>
        <p>{event.description}</p>
        <div className="form-butonlari">
          <Link className="button-link" to="/events">← Listeye dön</Link>
          {canEdit && (
            <Link className="button-link" to={`/admin/${event._id}/edit`}>
              Bu etkinliği güncelle
            </Link>
          )}
        </div>
      </section>
    </>
  );
}

export default EventDetail;
