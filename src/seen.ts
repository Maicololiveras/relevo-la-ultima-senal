export function createSeen(storage: Pick<Storage, 'getItem' | 'setItem'> | undefined) {
  const session = new Set<string>();

  function has(id: string): boolean {
    if (!session.has(id)) {
      try {
        if (storage?.getItem(`relevo.seen.${id}`) === '1') session.add(id);
      } catch { /* Session only. */ }
    }
    return session.has(id);
  }

  function play(id: string, present: (finish: () => void) => void, done: () => void): void {
    const key = `relevo.seen.${id}`;
    if (has(id)) return done();

    let finished = false;
    present(() => {
      if (finished) return;
      finished = true;
      session.add(id);
      try { storage?.setItem(key, '1'); } catch { /* Session only. */ }
      done();
    });
  }

  return { has, play };
}
