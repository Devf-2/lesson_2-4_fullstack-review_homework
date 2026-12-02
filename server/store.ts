import { readFile, writeFile, rename, rm, unlink } from 'node:fs/promises';
import type { Booking } from '../shared/booking.ts';
import { parseBookings } from '../shared/booking.ts';
import { dataFile, failFile } from './paths.ts';

// Готовое хранилище, как в ДЗ 2-3: операции одного процесса выполняются по очереди.
let tail: Promise<unknown> = Promise.resolve();
function serial<T>(action: () => Promise<T>): Promise<T> {
  const next = tail.then(action);
  tail = next.catch(() => undefined);
  return next;
}

// Файл проверяется той же функцией, что и ответ API в браузере.
async function read(): Promise<Booking[]> {
  return parseBookings(JSON.parse(await readFile(dataFile, 'utf8')));
}

async function write(rows: Booking[]): Promise<void> {
  parseBookings(rows);
  // Учебный отказ возникает до изменения файла и расходуется одной записью.
  try {
    await unlink(failFile);
    throw new Error('Учебный отказ записи.');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  const temporary = dataFile + '.tmp';
  try {
    await writeFile(temporary, JSON.stringify(rows, null, 2) + '\n', 'utf8');
    await rename(temporary, dataFile);
  } finally { await rm(temporary, { force: true }); }
}

export const store = {
  list: (): Promise<Booking[]> => serial(read),
  // change получает свежий массив draft. Изменения draft сохраняются в файл
  // до завершения Promise. Возвращённое значение — результат edit, не новый массив.
  // Исключение внутри change отменяет запись. Не вызывайте store.list или edit внутри change.
  edit: <T>(change: (draft: Booking[]) => T | Promise<T>): Promise<T> => serial(async () => {
    const draft = await read();
    const before = JSON.stringify(draft);
    const result = await change(draft);
    if (JSON.stringify(draft) !== before) await write(draft);
    return result;
  }),
};
