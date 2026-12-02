import type { Booking } from '../shared/booking.ts';
import { store } from './store.ts';
import { HttpError } from './http.ts';

// Чтение уже работает. Параметр url понадобится только для бонуса Д1.
export async function listBookings(_url: URL): Promise<Booking[]> {
  return store.list();
}

// HW-Б2: создание заявки. Тело запроса — недоверенный unknown.
// Проверьте поля и свободные места сеанса; запись выполняет store.edit.
export async function createBooking(_body: unknown): Promise<Booking> {
  throw new HttpError(501, 'NOT_IMPLEMENTED', 'Создание заявки пока не реализовано.');
}

// HW-Б3: отмена заявки и повтор отмены.
export async function cancelBooking(_id: string, _body: unknown): Promise<Booking> {
  throw new HttpError(501, 'NOT_IMPLEMENTED', 'Отмена заявки пока не реализована.');
}
