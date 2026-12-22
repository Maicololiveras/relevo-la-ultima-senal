// Sprite digits: outline, shadow, body, accent, highlight. Dots are transparent.
const bursts = {
  bone: {
    ink: ['#442639', '#ac6556', '#e7bb86', '#f8d99c', '#fff0cf'],
    parts: [
      ['.00...00.', '043000340', '023444320', '.0333320.', '042000230', '.00...00.'],
      ['..0000.', '.044330', '0430020', '030..0.', '030....', '.020...', '..0....'],
    ],
  },
  metal: {
    ink: ['#14213c', '#47648a', '#93d7ed', '#ffbc50', '#e7faff'],
    parts: [
      ['..020..', '.02220.', '0221220', '321.120', '0221220', '.02220.', '..020..'],
      ['..00000', '.033320', '0321420', '021210.', '01010..', '.0.0...'],
    ],
  },
  mutation: {
    ink: ['#321444', '#bc398b', '#3ee6ad', '#a4f96c', '#efffc0'],
    parts: [
      ['..000..', '.03330.', '0344230', '0321230', '022330.', '.010...', '..01...', '...0...'],
      ['...00..', '..0340.', '.03230.', '03210..', '.010.00', '..0110.', '...00..'],
    ],
  },
}

export function drawBurst(c: CanvasRenderingContext2D, x: number, y: number, age: number, kind: 'bone' | 'metal' | 'mutation'): void {
  if (age < 0 || age >= 36) return
  const { ink, parts } = bursts[kind]
  const bio = kind === 'mutation'
  const alpha = c.globalAlpha
  c.save()
  c.translate(Math.round(x), Math.round(y))

  // Broken pressure fronts: the second pulse travels inside the first.
  for (let wave = 0; wave < 2; wave++) {
    const t = (age - wave * 4) / 16
    if (t < 0 || t >= 1) continue
    const radius = 5 + (bio ? 54 : 40) * t * (2 - t)
    c.globalAlpha = alpha * (1 - t) * 0.68
    c.fillStyle = ink[wave ? 1 : 2]
    for (let i = 0; i < 96; i++) {
      if (i % 16 >= 14 - Math.floor(t * 8)) continue
      const a = i * Math.PI / 48 + wave * 0.5
      c.fillRect(Math.round(radius * Math.cos(a)) - 1, Math.round(radius * Math.sin(a) * 0.8) - 1, 3, 2)
    }
  }

  // Spark tails cool from the tip back; spores curl instead of falling.
  for (let i = 0; i < 22; i++) {
    const life = 13 + i * 7 % 12
    if (age >= life) continue
    c.globalAlpha = alpha * (1 - age / life)
    for (let j = 3; j >= 0; j--) {
      const t = age + 2 - j
      if (t < 0) continue
      const a = i * 2.4 + (bio ? t * 0.045 : 0)
      const r = t * (3 + i % 5) / (1 + t * 0.065)
      const drift = bio ? -t * 0.6 : t * t * 0.043
      c.fillStyle = j === 0 ? ink[3] : kind === 'metal' ? '#ee602c' : ink[1]
      c.fillRect(Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a) * 0.8 + drift), j ? 2 : 3, 2)
    }
  }

  // Quarter turns preserve hard pixel edges on the tumbling fragments.
  c.globalAlpha = alpha * Math.min(1, (36 - age) / 12)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.25
    const r = 4 + age * (1.7 + i * 3 % 5 * 0.4) / (1 + age * 0.025)
    const lift = bio ? -age * 0.7 : age * (age * 0.075 - 1.5)
    const sprite = parts[i % 2]
    c.save()
    c.translate(Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a) * 0.7 + lift))
    c.rotate((i + Math.floor(age / (3 + i % 3))) * Math.PI / 2)
    for (let row = 0; row < sprite.length; row++) {
      for (let col = 0; col < sprite[row].length; col++) {
        const pixel = sprite[row][col]
        if (pixel === '.') continue
        c.fillStyle = ink[Number(pixel)]
        c.fillRect(col - Math.floor(sprite[row].length / 2), row - Math.floor(sprite.length / 2), 1, 1)
      }
    }
    c.restore()
  }
  c.restore()
}
