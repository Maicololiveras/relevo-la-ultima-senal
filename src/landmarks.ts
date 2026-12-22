// One mid-distance silhouette at a time. Keep the bottom of the frame clear for combat.
export function landmarks(c: CanvasRenderingContext2D, stage: number, camera: number, tick: number): void {
  const center = 140 - Math.floor(camera * .32) % 576
  const x = center < -96 ? center + 576 : center
  if (x > 480) return
  const t = tick / 36
  const { sin, cos, round } = Math
  const steel = '#34536c', ice = '#77b3bc', rust = '#935054', ember = '#ffa367'
  const ink = '#101c34', plum = '#341937', blood = '#883156', rose = '#f57e89'
  const sides = [-1, 1]
  c.save()
  c.translate(x, 0)
  function box(color: string, a: number, b: number, w: number, h: number) {
    c.fillStyle = color
    c.fillRect(round(a), round(b), round(w), round(h))
  }
  function oval(color: string, a: number, b: number, w: number, h: number) {
    for (let j = -h; j <= h; j += 2) {
      const r = round(w * Math.sqrt(1 - (j / (h + 1)) ** 2))
      box(color, a - r, b + j, 2 * r + 1, 2)
    }
  }
  function beam(color: string, a: number, b: number, endX: number, endY: number, size: number) {
    const n = Math.ceil(Math.max(Math.abs(endX - a), Math.abs(endY - b)) / size) + 1
    for (let j = 0; j <= n; j++) {
      box(color, a + (endX - a) * j / n - size / 2, b + (endY - b) * j / n - size / 2, size, size)
    }
  }

  if (stage === 1) {
    // The pump has grown a heart. Its pressure wave travels back up the hoses.
    for (const d of sides) {
      box(ink, d * 37 - 9, 0, 18, 95)
      box(steel, d * 37 - 5, 0, 5, 78)
      for (let i = 0; i < 4; i++) box(ink, d * 37 - 11, 24 + i * 16, 22, 6)
      beam(ink, d * 37, 91, 0, 122, 17)
      beam(steel, d * 37, 89, 0, 120, 4)
      for (let i = 0; i < 22; i++) {
        const a = d * (19 + 9 * sin(i / 4 + d))
        box(plum, a - 5, 4 * i, 11, 5)
        box((i + (tick >> 2)) % 15 < 2 ? rose : blood, a - 3, 4 * i, 4, 4)
      }
    }
    const beat = round(4 * Math.max(0, sin(t * 4)) ** 6)
    oval(ink, 0, 84, 34, 37)
    oval(blood, 0, 84, 23 + beat, 27 + beat)
    for (const d of sides) {
      oval(rose, 9 * d, 74 - beat, 7, 9)
      for (let i = 0; i < 4; i++) beam(steel, d * 30, 65 + 12 * i, d * (5 + beat), 77 + 10 * i, 5)
    }
    beam(plum, 6, 61, -6, 90, 4)
    beam(plum, -6, 90, 3, 108, 3)
  } else if (stage === 2) {
    // Evacuation helicopter snagged on its own winch, last rotor windmilling.
    const y = 78 + 2 * sin(t)
    beam(plum, -21, y, 29, 0, 2)
    beam(plum, -9, y, -69, y - 23, 9)
    beam(plum, -64, y - 20, -73, y - 37, 6)
    beam(rust, -27, y - 10, -67, y - 25, 2)
    for (let i = 0; i < 3; i++) {
      const a = t * 3 + i * Math.PI * 2 / 3
      beam(plum, -69, y - 25, -69 + cos(a) * 12, y - 25 + sin(a) * 12, 3)
    }
    box(plum, -6, y - 28, 7, 21)
    const blade = 65 * cos(t * 1.7)
    beam(plum, -blade, y - 28 - blade / 8, blade, y - 28 + blade / 8, 3)
    oval(plum, 4, y, 37, 19)
    box(rust, -22, y - 15, 38, 3)
    box(rust, -17, y - 9, 13, 18)
    oval(rust, 24, y - 4, 12, 9)
    beam(plum, 18, y - 14, 25, y + 5, 3)
    for (const d of sides) beam(plum, 4 + d * 14, y + 12, 4 + d * 19, y + 25, 4)
    box(plum, -26, y + 24, 60, 3)
    box(tick % 90 < 9 ? ember : rust, 35, y + 4, 5, 3)
    beam(plum, -10, y, -10 + 9 * sin(t), y + 54, 2)
  } else if (stage === 3) {
    // A split skull held apart while the scanner maps a replacement cortex.
    const scan = 83 + sin(t) * 26
    for (const d of sides) {
      const a = d * (13 + 3 * sin(t))
      box(ink, 48 * d - 7, 0, 14, 147)
      box(steel, 48 * d - 3, 31, 5, 102)
      for (const y of [65, 108]) beam(ink, 48 * d, y, a, 83, 9)
      oval(ink, a, 78, 22, 30)
      oval('#437686', a, 76, 18, 23)
      box(ink, a - (d > 0 ? 20 : -9), 48, 11, 62)
      oval(ink, a + d * 2, 84, 10, 9)
      box(ice, a + d * 3 - 2, 82, 4, 3)
      for (let i = 0; i < 3; i++) box(ice, a + d * (i * 5 - 6) - 2, 97, 3, 11 - i * 2)
      box(steel, 43 * d - 7, scan - 5, 14, 11)
    }
    for (let i = 0; i < 6; i++) oval(blood, 5 * sin(i + t), 62 + i * 6, 7, 4)
    box('#63ffdc33', -42, scan - 6, 84, 7)
    box('#70e5cf', -42, scan, 84, 1)
  } else if (stage === 4) {
    // A great vine-serpent coils around the canopy and tastes the air.
    const leaf = '#457958', moss = '#88b765', bark = '#133537'
    for (let i = 0; i < 40; i++) {
      const a = 29 * sin(i / 6 + .22 * sin(t))
      const y = 145 - i * 2
      oval(bark, a, y, 15, 10)
      box(leaf, a - 11, y - 4, 6, 5)
      if (i % 4 === 0) beam(moss, a + 9, y - 4, a + 1, y, 3)
    }
    const y = 62 + 3 * sin(t)
    oval(bark, 18, y, 33, 17)
    oval(leaf, 14, y - 6, 26, 10)
    beam(bark, -9, y - 4, -24, y - 24, 6)
    oval('#d7de74', 21, y - 5, 7, 6)
    box(bark, 20, y - 11, 2, 12)
    box(leaf, 16, y + 7, 34, 2)
    for (const a of [26, 42]) beam(moss, a, y + 8, a - 3, y + 16, 3)
    const tip = 50 + 15 * Math.max(0, sin(t * 3))
    box(rose, 49, y + 7, tip - 48, 2)
    for (const d of sides) beam(rose, tip, y + 8, tip + 6, y + 8 + 3 * d, 1)
  } else if (stage === 5) {
    // Armoured courier blimp pacing the convoy, tow lines dangling empty.
    const y = 57 + 4 * sin(t)
    for (const d of sides) {
      beam(plum, -48, y, -66, y + 20 * d, 10)
      beam(plum, d * 36, y, d * 17, y + 30, 3)
      beam(plum, d * 14, y + 33, d * 14 - 22, y + 47 + 3 * sin(t + d), 1)
    }
    oval(plum, 0, y, 61, 20)
    oval(rust, 2, y - 4, 55, 13)
    box(ember, -32, y - 14, 48, 2)
    for (let i = -2; i <= 2; i++) beam(plum, i * 18, y - 17, i * 20 - 5, y + 12, 4)
    box(plum, -24, y + 24, 48, 12)
    for (let i = 0; i < 5; i++) box(ember, i * 7 - 11, y + 27, 4, 3)
    const h = 10 * sin(tick / 5)
    beam(rust, -27, y + 30 - h, -27, y + 30 + h, 3)
  } else if (stage === 6) {
    // Deep-sea angler; the lure goes dark as its jaws open.
    const y = 88 + 6 * sin(t), gape = 7 + 6 * sin(2 * t)
    for (const d of sides) beam(ink, -37, y, -70, y + d * 18 + 8 * sin(t * 2), 11)
    for (let i = 0; i < 6; i++) beam(steel, i * 10 - 27, y - 12, i * 10 - 40, y - 28 - i, 4)
    oval(ink, 0, y, 53, 29)
    for (let i = 0; i < 4; i++) beam(steel, i * 6 - 23, y - 11, i * 6 - 28, y + 8, 2)
    for (let i = 0; i < 9; i++) box('#174362', 13 + i * 5, y + 6 - i, 5, i + gape)
    for (let i = 0; i < 5; i++) beam(ice, 17 + i * 8, y + 4 - i * 1.6, 15 + i * 8, y + 10, 2)
    oval(steel, 23, y - 12, 8, 8)
    oval(ice, 26, y - 12, 3, 3)
    beam(ink, 13, y - 26, 37, y - 49, 3)
    beam(ink, 37, y - 49, 62, y - 39, 3)
    box(ink, 61, y - 39, 2, 16)
    oval(gape > 10 ? steel : '#75dcd4', 62, y - 22, 5, 6)
  } else if (stage === 7) {
    // Molten metal leaking through a cracked foundry press.
    const y = 78 + 18 * sin(t * 2)
    box(plum, -24, 0, 48, y)
    for (const d of sides) {
      box(rust, d * 15 - 3, 0, 6, y)
      box(plum, d * 48 - 9, 0, 18, 143)
      box(rust, d * 48 - 6, 29, 3, 108)
    }
    box(plum, -43, y - 18, 86, 29)
    for (let i = 0; i < 7; i++) beam(rust, -38 + 11 * i, y, -31 + 11 * i, y - 12, 5)
    box(plum, -55, 116, 110, 31)
    box(rust, -37, 111, 74, 7)
    box(ember, -27, 109, 54, 4)
    for (let i = 0; i < 5; i++) {
      const a = i * 9 - 19, drop = (tick + i * 17) % 39 / 39
      box(rust, a, y + 6, 4, 105 - y)
      box(ember, a, y + 6 + drop * (98 - y), 2, 6)
    }
  } else if (stage === 8) {
    // Broken solar wings still track the sun on a derelict station.
    const y = 82 + 4 * sin(t), angle = .22 * sin(t / 2)
    for (const d of sides) {
      beam(ink, 0, y, d * 68, y + d * 68 * angle, 6)
      for (let i = 0; i < 6; i++) {
        const a = d * (24 + 9 * i)
        for (let j = -2; j <= 2; j++) {
          if (d === 1 && i - j > 4) continue
          box(ink, a - 5, y + a * angle + j * 8 - 5, 10, 10)
          box('#524f93', a - 4, y + a * angle + j * 8 - 4, 8, 7)
          box((i + (tick >> 4)) % 9 ? '#747ab2' : ice, a - 4, y + a * angle + j * 8 - 4, 7, 1)
        }
      }
    }
    box(ink, -10, y - 39, 20, 78)
    oval(steel, 0, y, 19, 21)
    oval(ink, 0, y, 14, 16)
    for (let i = 0; i < 8; i++) box(ice, 11 * cos(t + i * .785) - 1, y + 13 * sin(t + i * .785), 3, 3)
  } else if (stage === 9) {
    // The queen's chrysalis splits along the sternum with each breath.
    const breath = 4 + 3 * sin(t * 2)
    for (const d of sides) {
      beam(plum, d * 45, 0, d * 11, 63, 8)
      beam(blood, d * 45, 0, d * 11, 63, 2)
      for (let i = 0; i < 3; i++) {
        const knee = d * (48 + breath + i * 4)
        beam(plum, 0, 70 + i * 9, knee, 39 + i * 23, 6)
        beam(plum, knee, 39 + i * 23, knee + d * 12, 71 + i * 26, 3)
      }
    }
    oval(plum, 0, 86, 36, 49)
    oval(blood, 0, 88, 27, 39)
    oval(rose, 0, 83, round(breath), 32)
    for (const d of sides) for (let i = 0; i < 6; i++) {
      const a = d * (30 - (i - 2) ** 2)
      beam(plum, a, 51 + i * 11, d * breath, 64 + i * 11, 8)
      beam('#b14a6a', a, 49 + i * 11, d * breath, 62 + i * 11, 2)
    }
  } else if (stage === 10) {
    // The broadcast assembles a fragmented, crowned face out of signal lines.
    const gold = '#e2bd80', violet = '#654582'
    for (const d of sides) {
      for (let i = 0; i < 3; i++) {
        const a = d * (30 + i * 13), y = 42 + i * 12 + 5 * sin(t + i)
        beam(plum, a, y, d * 21, 102 + i * 10, 10)
        beam(violet, a, y, d * 21, 102 + i * 10, 3)
        oval(gold, a, y, 2, 3)
      }
    }
    for (let i = 0; i < 29; i++) {
      const y = 45 + 3 * i, w = Math.min(15 + 2 * i, 29, 61 - 2 * i)
      const a = (i + (tick >> 2)) % 23 < 2 ? 6 * sin(tick / 4) : 0
      box(plum, a - w, y, w * 2, 3)
      box(violet, a - w, y, w, 2)
      if (i < 10) box(gold, a - 1, y, 2, 2)
      if (i >= 11 && i <= 13) for (const d of sides) box(gold, a + d * (17 - (i - 11) * 4) - 5, y, 10, 2)
      if (i > 17) box('#a279aa', a - 6, y, 12, 1)
    }
  }
  c.restore()
}
