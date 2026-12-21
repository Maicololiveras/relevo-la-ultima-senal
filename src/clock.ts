export function clock(tick: () => void) {
  let previous: number | undefined;
  let debt = 0;
  return (now: number, playing: boolean) => {
    if (!playing) {
      previous = undefined;
      debt = 0;
      return;
    }
    // Accumulate in tick-milliseconds; avoid rounding 1000 / 60 per frame.
    debt += Math.min(100, now - (previous ?? now)) * 60;
    previous = now;
    while (debt >= 1000 - 1e-7) {
      debt -= 1000;
      tick();
    }
  };
}
