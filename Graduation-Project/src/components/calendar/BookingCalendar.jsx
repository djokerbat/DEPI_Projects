import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { toISODate } from '../../utils/dates';
import { isBookableDate } from '../../utils/schedule';

// Month view used to pick a booking date; only the doctor's working days are clickable.
export default function BookingCalendar({ doctor, selected, onSelect }) {
  return (
    <FullCalendar
      key={doctor.id}
      plugins={[dayGridPlugin, interactionPlugin]}
      initialView="dayGridMonth"
      initialDate={selected || undefined}
      firstDay={6}
      height="auto"
      headerToolbar={{ left: 'prev', center: 'title', right: 'next' }}
      dayCellClassNames={({ date }) => {
        const iso = toISODate(date);
        if (iso === selected) return ['fc-day-selected'];
        return [isBookableDate(doctor, iso) ? 'fc-day-bookable' : 'fc-day-unavailable'];
      }}
      dateClick={({ dateStr }) => {
        if (isBookableDate(doctor, dateStr)) onSelect(dateStr);
      }}
    />
  );
}
