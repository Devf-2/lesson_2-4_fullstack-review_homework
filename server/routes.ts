import type { IncomingMessage, ServerResponse } from 'node:http';
import { HttpError, readJson, sendJson } from './http.ts';
import { listBookings, createBooking, cancelBooking } from './bookings.ts';

// Готовое сопоставление метода и адреса с функцией из bookings.ts.
export async function route(req: IncomingMessage, res: ServerResponse, url: URL): Promise<void> {
  if (url.pathname === '/api/bookings') {
    if (req.method === 'GET') {
      sendJson(res, 200, await listBookings(url));
      return;
    }
    if (req.method === 'POST') {
      sendJson(res, 201, await createBooking(await readJson(req)));
      return;
    }
    res.setHeader('Allow', 'GET, POST');
    throw new HttpError(405, 'METHOD', 'Для списка заявок доступны GET и POST.');
  }
  const match = /^\/api\/bookings\/([^/]+)$/.exec(url.pathname);
  if (match) {
    if (req.method !== 'PATCH') {
      res.setHeader('Allow', 'PATCH');
      throw new HttpError(405, 'METHOD', 'Для отмены заявки нужен PATCH.');
    }
    sendJson(res, 200, await cancelBooking(decodeURIComponent(match[1]), await readJson(req)));
    return;
  }
  throw new HttpError(404, 'NOT_FOUND', 'Маршрут не найден.');
}
