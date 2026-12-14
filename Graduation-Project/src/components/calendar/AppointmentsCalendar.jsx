import { useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { SLOT_MINUTES } from '../../utils/constants';

const toEvent = (a) => {
  const start = new Date(`${a.date}T${a.time}:00`);
  return {
    id: a.id,
    title: `${a.patientName} · ${a.doctorName}`,
    start,
    end: new Date(start.getTime() + SLOT_MINUTES * 60000),
    classNames: [`status-${a.status.toLowerCase()}`],
  };
};

export default function AppointmentsCalendar({ appointments, onSelect }) {
  const events = useMemo(() => appointments.map(toEvent), [appointments]);
  const isSmall = window.matchMedia('(max-width: 767px)').matches;

  return (
    <FullCalendar
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
      initialView={isSmall ? 'timeGridDay' : 'dayGridMonth'}
      headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
      buttonText={{ today: 'Today', month: 'Month', week: 'Week', day: 'Day' }}
      firstDay={6}
      height="auto"
      slotMinTime="09:00:00"
      slotMaxTime="21:00:00"
      allDaySlot={false}
      dayMaxEvents={3}
      nowIndicator
      events={events}
      eventClick={({ event }) => onSelect(event.id)}
    />
  );
}
