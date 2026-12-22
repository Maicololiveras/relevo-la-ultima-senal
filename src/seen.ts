export function createSeen(storage: Pick<Storage, 'getItem' | 'setItem'> | undefined) {
  const session = new Set<string>();

  function play(id: string, present: (finish: () => void) => void, done: () => void): void {
    const key = `relevo.seen.${id}`;
    if (!session.has(id)) {
      try {
        if (storage?.getItem(key) === '1') session.add(id);
      } catch { /* Session only. */ }
    }
    if (session.has(id)) return done();

    let finished = false;
    present(() => {
      if (finished) return;
      finished = true;
      session.add(id);
      try { storage?.setItem(key, '1'); } catch { /* Session only. */ }
      done();
    });
  }

  return { play };
}
