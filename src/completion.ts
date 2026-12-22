import type { modes } from './difficulty.ts';
import { available } from './routes.ts';

type Mode = keyof typeof modes;
type Kind = 'main' | 'interior' | 'giant';
const counts = { main: 10, interior: 20, giant: 1 };

export function createCompletion(storage: Pick<Storage, 'getItem' | 'setItem'> | undefined) {
  const session = new Set<string>();
  const key = (mode: Mode, kind: Kind, id: number) => `relevo.completion.${mode}.${kind}.${id}`;

  function record(mode: Mode, kind: Kind, id: number): boolean {
    if (!Number.isInteger(id) || id < 1 || id > counts[kind]) return false;
    const flag = key(mode, kind, id);
    session.add(flag);
    if (!storage) return false;
    try {
      storage.setItem(flag, '1');
      return true;
    } catch { return false; }
  }

  function won(flag: string): boolean {
    if (session.has(flag)) return true;
    try {
      if (storage?.getItem(flag) === '1') session.add(flag);
    } catch { /* Session only. */ }
    return session.has(flag);
  }

  function status(mode: Mode, stage: number, side: number[]) {
    const main: number[] = [];
    const interior: number[] = [];
    const reached = Number.isInteger(stage) && stage >= 1 && stage <= 10 ? stage : 1;
    for (let id = 1; id <= 10; id++) {
      if (id < reached || won(key(mode, 'main', id))) main.push(id);
    }
    for (let id = 1; id <= 20; id++) {
      if (won(key(mode, 'interior', id))) interior.push(id);
    }
    const operations = new Set(side.filter(id => available(id, 10)));
    const total = main.length + interior.length + operations.size;
    return { main, interior, total, unlocked: total === 50 };
  }

  // El Sol Hueco comes after the 50 victories and is not one of them.
  const beaten = (mode: Mode) => won(key(mode, 'giant', 1));

  return { record, status, beaten };
}
