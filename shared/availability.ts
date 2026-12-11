import type { Booking, BookingSlot } from './booking.ts';
import { SLOT_CAPACITY } from './slots.ts';

export function countTakenSeats(
  bookings: Booking[],
  slot: BookingSlot,
): number {
  let takenSeats = 0;

  for (const booking of bookings) {
    if (booking.slot === slot && booking.status !== 'cancelled') {
      takenSeats += booking.seats;
    }
  }

  return takenSeats;
}

export function getFreeSeats(
  bookings: Booking[],
  slot: BookingSlot,
): number {
  return SLOT_CAPACITY[slot] - countTakenSeats(bookings, slot);
}