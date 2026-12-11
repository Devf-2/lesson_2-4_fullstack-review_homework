import { randomUUID } from 'node:crypto';
import type { Booking } from '../shared/booking.ts';
import { MAX_SEATS_PER_BOOKING } from '../shared/slots.ts';
import { getFreeSeats } from '../shared/availability.ts';
import { store } from './store.ts';
import { HttpError } from './http.ts';

// Чтение уже работает. Параметр url понадобится только для бонуса Д1.
export async function listBookings(_url: URL): Promise<Booking[]> {
  return store.list();
}

// HW-Б2: создание заявки. Тело запроса — недоверенный unknown.
// Проверьте поля и свободные места сеанса; запись выполняет store.edit.
export async function createBooking(body: unknown): Promise<Booking> {
  if (
    typeof body !== 'object'
    || body === null
    || Array.isArray(body)
  ) {
    throw new HttpError(400, 'INVALID_INPUT', 'Ожидался объект заявки.');
  }

  if (!('name' in body) || !('seats' in body) || !('slot' in body)) {
    throw new HttpError(400, 'INVALID_INPUT', 'Укажите имя, число мест и сеанс.');
  }

  const { name, seats, slot } = body;

  if (typeof name !== 'string' || name.trim().length === 0) {
    throw new HttpError(400, 'INVALID_INPUT', 'Введите непустое имя.');
  }

  if (
    typeof seats !== 'number'
    || !Number.isInteger(seats)
    || seats < 1
    || seats > MAX_SEATS_PER_BOOKING
  ) {
    throw new HttpError(400, 'INVALID_INPUT', 'Число мест должно быть целым от 1 до 4.');
  }

  if (slot !== 'morning' && slot !== 'evening') {
    throw new HttpError(400, 'INVALID_INPUT', 'Выберите утро или вечер.');
  }

  return store.edit((draft) => {
    if (seats > getFreeSeats(draft, slot)) {
      throw new HttpError(409, 'NOT_ENOUGH_SEATS', 'На выбранный сеанс не хватает мест.');
    }

    const booking: Booking = {
      id: randomUUID(),
      name: name.trim(),
      seats,
      slot,
      status: 'new',
      source: 'web',
    };

    draft.push(booking);
    return booking;
  });
}

// HW-Б3: отмена заявки и повтор отмены.
export async function cancelBooking(
  id: string,
  body: unknown,
): Promise<Booking> {
  if (
    typeof body !== 'object'
    || body === null
    || Array.isArray(body)
    || !('status' in body)
    || body.status !== 'cancelled'
  ) {
    throw new HttpError(400, 'INVALID_CANCEL', 'Для отмены передайте статус cancelled.');
  }

  return store.edit((draft) => {
    const booking = draft.find((item) => item.id === id);

    if (booking === undefined) {
      throw new HttpError(404, 'NOT_FOUND', 'Заявка не найдена.');
    }

    if (booking.status === 'cancelled') {
      return booking;
    }

    booking.status = 'cancelled';
    return booking;
  });
}