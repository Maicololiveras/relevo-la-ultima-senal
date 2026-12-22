import type { Shot } from './weapons.ts'

// Right-facing stamps: outline, shadow, body, hot edge, core, steel.
const rounds = [
  {
    ink: ['#091931', '#235abd', '#0dbce6', '#64fff1', '#f1ffff'],
    rows: [
      '...1111.....',
      '112333321...',
      '..123444321.',
      '233444444432',
      '..123444321.',
      '112333321...',
      '...1111.....',
    ],
  },
  {
    ink: ['#311832', '#bc5529', '#ff9825', '#ffdb59', '#ffffd6'],
    rows: ['..00..', '.0340.', '124430', '.0230.', '..00..'],
  },
  {
    ink: ['#241445', '#7830cd', '#ca55ff', '#f7aaff', '#fffaff'],
    rows: [
      '...21......',
      '...1321....',
      '11..14321..',
      '23333444321',
      '44444444443',
      '23333444321',
      '11..14321..',
      '...1321....',
      '...21......',
    ],
  },
  {
    ink: ['#711744', '#ed4126', '#ff8b18', '#ffdd48', '#fffcd2'],
    rows: [
      '...11..........',
      '....1211.111...',
      '11...12212221..',
      '.1221123323321.',
      '..123223343321.',
      '112333344444321',
      '..1233444444321',
      '...12233344321.',
      '.11221.123321..',
      '11......1221...',
      '..........1....',
    ],
  },
  {
    ink: ['#10122a', '#4b526d', '#de384c', '#ffac4d', '#fff8d4', '#a1c5d9'],
    rows: [
      '0000...........',
      '02220000000....',
      '.013055555200..',
      '01050444452330.',
      '050505115522220',
      '01050111112220.',
      '.012011111200..',
      '02220000000....',
      '0000...........',
    ],
  },
]

const danger = {
  ink: ['#180923', '#a50947', '#ff174b', '#ffad66', '#fffed9'],
  rows: [
    '...00000...',
    '..0222220..',
    '.022333220.',
    '02234443220',
    '02344444320',
    '02344444320',
    '02344444320',
    '02234443220',
    '.022333220.',
    '..0222220..',
    '...00000...',
  ],
}
const inferno = ['#260c30', '#a32378', '#ff5721', '#ffce38', '#ffffbe', '#de90ff']

export function ordnance(c: CanvasRenderingContext2D, shot: Shot, tick: number): void {
  const { hostile, weapon } = shot
  const sprite = hostile ? danger : rounds[weapon]
  const ink = !hostile && shot.demon ? inferno : sprite.ink
  const frame = (tick >> 1) & 3
  const flare = frame === 3 ? 1 : frame
  c.save()
  c.translate(Math.round(shot.x), Math.round(shot.y))
  c.save()
  c.rotate(Math.atan2(shot.vy, shot.vx))
  function bar(color: number, x: number, y: number, w: number, h = 1) {
    c.fillStyle = ink[color]
    c.fillRect(x, y, w, h)
  }

  if (hostile) {
    if (weapon === 2) {
      bar(0, -21, -3, 21, 7)
      bar(2, -20, -2, 20, 5)
      bar(4, -18, -1, 18, 3)
      for (const side of [-1, 1]) bar(3, -12 - frame * 2, side * 3, 5)
    } else {
      bar(1, -10 - flare, -1, 9, 3)
      bar(2, -8 - flare, 0, 6)
      bar(2, -12 - frame, 0, 1)
    }
    // Keep the warning ring circular and its white center fixed on the hit point.
    c.restore()
  } else {
    switch (weapon) {
      case 0:
        bar(1, -15 - frame, 0, 12)
        for (const side of [-1, 1]) bar(2, -11 - flare, side * 2, 5)
        break
      case 1:
        bar(1, -7 - flare, 0, 6)
        bar(3, -5 + frame, 0, 2)
        break
      case 2:
        bar(1, -28, -1, 25, 3)
        bar(4, -26, 0, 24)
        for (let i = 0; i < 6; i++) {
          const y = 2 + ((i + frame) & 1)
          for (const side of [-1, 1]) bar(2, -30 + i * 4 - frame, side * y, 4)
        }
        break
      case 3:
        for (const side of [-1, 1]) {
          const reach = 3 + ((frame + side) & 3)
          bar(1, -7 - reach, side * 3, reach + 3, 2)
          bar(2, -5 - reach, side * 3, reach)
          bar(3, -10 - reach, side * reach, 2)
        }
        break
      case 4:
        bar(2, -14 - flare, -2, 8 + flare, 5)
        bar(3, -18 - frame, 0, 12 + frame)
        bar(4, -12 - flare, -1, 6 + flare, 3)
        for (const side of [-1, 1]) bar(3, -18 - frame, side * 2, 2)
        break
    }
    if (shot.demon) {
      // Paired swept horns leave a violet afterimage, even on the small pellets.
      const spread = weapon === 1 ? 2 : 4
      for (const side of [-1, 1]) {
        bar(1, -7 - flare, side * (spread + 1), 4 + flare)
        bar(5, -5, side * spread, 4)
        bar(3, -2, side * (spread - 1), 3)
      }
    }
  }

  const rows = sprite.rows
  const left = -Math.floor(rows[0].length / 2)
  const top = -Math.floor(rows.length / 2)
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y]
    for (let x = 0; x < row.length;) {
      let end = x + 1
      while (row[end] === row[x]) end++
      if (row[x] !== '.') bar(Number(row[x]), left + x, top + y, end - x)
      x = end
    }
  }
  if (!hostile) c.restore()
  c.restore()
}
