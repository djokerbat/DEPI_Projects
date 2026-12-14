import { PERIODS, SLOT_MINUTES } from './constants';
import { nowTime, parseISODate, todayISO } from './dates';

const pad = (n) => String(n).padStart(2, '0');

export function slotsForPeriod(periodKey) {
  const { start, end } = PERIODS[periodKey];
  const slots = [];
  for (let minutes = start * 60; minutes < end * 60; minutes += SLOT_MINUTES) {
    slots.push(`${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`);
  }
  return slots;
}

export const periodOfTime = (time) => (Number(time.split(':')[0]) < 15 ? 'morning' : 'evening');

export const isWorkingDay = (doctor, iso) => doctor.workingDays.includes(parseISODate(iso).getDay());

export const isBookableDate = (doctor, iso) => doctor.available && iso >= todayISO() && isWorkingDay(doctor, iso);

// Every slot of the day with a flag telling whether it can still be booked.
export function getDaySlots(doctor, iso, appointments) {
  if (!doctor || !iso || !isBookableDate(doctor, iso)) return [];
  const taken = new Set(
    appointments
      .filter((a) => a.doctorId === doctor.id && a.date === iso && a.status !== 'Cancelled')
      .map((a) => a.time),
  );
  return doctor.periods.flatMap((period) =>
    slotsForPeriod(period).map((time) => ({
      time,
      period,
      available: !taken.has(time) && (iso !== todayISO() || time > nowTime()),
    })),
  );
}
