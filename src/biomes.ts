type Canvas = CanvasRenderingContext2D

// Zenith, horizon, distant silhouettes, shadow, reflected light, active light.
const colors = [
  ['#352747','#ed805f','#81485a','#221d35','#ae6460','#ffca74'], // Ciudad
  ['#0c223b','#246379','#184458','#0d1b34','#398da1','#73ffdf'], // Omega
  ['#143643','#79b965','#386953','#102d35','#4e9862','#cbff68'], // Selva
  ['#654574','#ffc071','#b76a57','#302537','#ad6750','#ffe088'], // Convoy
  ['#11658a','#061a40','#104265','#081b37','#217a95','#6ce8fb'], // Base
  ['#2e1e37','#c04e31','#6d3641','#201a30','#935044','#ffad53'], // Fábrica
  ['#090d28','#392d67','#463e84','#161734','#585baa','#80dafa'], // Órbita
  ['#29163c','#942c68','#60214e','#240f33','#a74271','#ff91b6'], // Colmena
  ['#171535','#b370aa','#58467c','#181730','#74589d','#ffdf91']  // Señal
]

// All silhouettes are made of integer-aligned runs, including moving parts.
function box(c: Canvas, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), w, h)
}

function oval(c: Canvas, color: string, x: number, y: number, rx: number, ry: number) {
  c.fillStyle = color
  for (let j = -ry; j <= ry; j += 2) {
    const r = Math.round(rx * Math.sqrt(1 - j * j / ((ry + 1) ** 2)))
    c.fillRect(Math.round(x) - r, Math.round(y) + j, r * 2 + 1, 2)
  }
}

function strut(c: Canvas, color: string, x: number, y: number, dx: number, dy: number, size: number) {
  const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / size)
  for (let i = 0; i <= steps; i++) box(c, color, x + dx * i / steps, y + dy * i / steps, size, size)
}

export function biome(c: Canvas, stage: number, camera: number, tick: number): void {
  const [sky, haze, far, dark, rim, neon] = colors[stage - 2]
  c.save()
  const air = c.createLinearGradient(0, 0, 0, 144)
  air.addColorStop(0, sky)
  air.addColorStop(1, haze)
  c.fillStyle = air
  c.fillRect(0, 0, 384, 216)
  const drift = Math.floor(camera * 0.12)
  const pulse = Math.sin(tick / 23)
  const x0 = 224 - Math.floor(camera * 0.24) % 320

  if (stage === 2 || stage === 5) {
    const train = stage === 5
    const travel = train ? Math.floor(tick * 0.6) : 0
    const sun = 268 - Math.floor(camera / 40)
    oval(c, neon, sun, 70, 30, 30)
    for (let i = 0; i < 7; i++) box(c, haze, sun - 36, 75 + i * 4, 72, 1 + (i >> 2))
    const offset = drift + travel
    for (let i = Math.floor(offset / 28) - 1; i * 28 < offset + 408; i++) {
      const x = i * 28 - offset
      const top = 78 + (i * 31 + 54) % 54
      if (train) {
        // Layered mesas beyond the rail line.
        for (let j = 0; j < 6; j++) box(c, far, x - j * 4, top + j * 6, 22 + j * 8, 70)
      } else {
        box(c, far, x, top, 26, 110)
        box(c, far, x + 4, top - 8, 9, 10)
        for (let j = 0; j < 6; j++) box(c, rim, x + 5 + j % 3 * 6, top + 6 + j * 6, 3, 4)
      }
    }
    if (train) {
      for (let x = -((drift * 2 + travel * 3) % 128); x < 396; x += 128) {
        box(c, dark, x, 54, 5, 138)
        box(c, dark, x - 11, 60, 27, 4)
        for (let j = 0; j < 32; j++) box(c, dark, x + j * 4, 61 + Math.sin(j * Math.PI / 32) * 11, 4, 1)
      }
      for (let x = x0 - 320; x < 520; x += 320) {
        // Armoured locomotive, exhaust and reciprocating wheel linkage.
        for (let i = 0; i < 6; i++) {
          const t = (tick / 3 + i * 10) % 60
          oval(c, far, x - 43 - t, 99 - t * 0.72, 5 + (t >> 2), 6 + (t >> 3))
        }
        box(c, dark, x - 51, 97, 16, 35)
        box(c, dark, x - 82, 121, 167, 44)
        box(c, dark, x + 8, 94, 52, 28)
        box(c, dark, x + 2, 91, 64, 5)
        for (let j = 0; j < 3; j++) box(c, neon, x + 15 + j * 14, 101, 10, 10)
        for (let j = -3; j <= 3; j++) box(c, rim, x + j * 22 - 10, 125, 19, 15)
        for (let j = -2; j <= 2; j++) oval(c, rim, x + j * 31, 159, 13, 13)
        box(c, dark, x - 64 + Math.cos(tick / 5) * 6, 157 + Math.sin(tick / 5) * 6, 128, 5)
      }
    } else {
      for (let x = x0 - 320; x < 500; x += 320) {
        // Split high-rise with exposed floors, hanging rebar and a burning breach.
        box(c, dark, x - 42, 44, 32, 145)
        box(c, dark, x + 14, 72, 25, 110)
        for (let i = 0; i < 9; i++) {
          box(c, dark, x - 42 + i * 9, 33 + i * 5, 2, 56)
          box(c, dark, x - 48, 48 + i * 12, i < 3 ? 51 : 92, 4)
          box(c, rim, x - 43, 48 + i * 12, 26, 1)
          box(c, far, x - 36, 53 + i * 12, 17, 6)
          const h = 8 + Math.round(6 * Math.sin(tick / 6 + i * 2))
          box(c, haze, x - 12 + i * 4, 108 - h, 4, h)
          box(c, neon, x - 12 + i * 4, 108 - (h >> 1), 3, h >> 1)
        }
        strut(c, dark, x + 34, 73, 40, -33, 4)
        strut(c, dark, x + 55, 58, 38, 16, 3)
      }
    }
  } else if (stage === 3) {
    for (let x = -drift % 80; x < 384; x += 80) {
      box(c, far, x, 0, 8, 180)
      box(c, far, x, 66, 80, 4)
      box(c, rim, x + 15, 37, 48, 2)
      box(c, dark, x + 14, 119, 50, 45)
      for (let i = 0; i < 6; i++) box(c, rim, x + 19, 124 + i * 4, 9 + Math.floor(tick / 6 + i * 17) % 28, 2)
    }
    for (let x = x0 - 320; x < 460; x += 160) {
      box(c, dark, x - 13, 0, 26, 51)
      box(c, dark, x - 39, 47, 78, 119)
      box(c, rim, x - 32, 58, 64, 86)
      box(c, far, x - 26, 58, 52, 86)
      // Floating specimens suspended in illuminated cryoglass.
      const y = 87 + Math.sin(tick / 31 + (x - x0) * Math.PI / 160) * 6
      oval(c, dark, x, y, 15, 11)
      oval(c, neon, x + 4, y, 6, 3)
      for (let i = 0; i < 14; i++) box(c, dark, x - 7 + Math.sin(i / 3 + tick / 22) * 7, y + 8 + i * 2, 13 - (i >> 1), 2)
      box(c, neon, x - 30, 61, 2, 75)
      box(c, neon, x - 32, 57, 64, 2)
      box(c, neon, x - 32, 59 + (tick >> 1) % 82, 64, 1)
      for (let j = -2; j <= 2; j++) box(c, rim, x + j * 12 - 4, 149, 8, 4)
    }
  } else if (stage === 4) {
    for (let x = -drift % 68; x < 430; x += 68) {
      box(c, far, x, 0, 17, 180)
      strut(c, far, x, 94, 38, -45, 9)
      oval(c, far, x + 34, 47, 44, 19)
      oval(c, far, x, 148, 42, 22)
    }
    for (let x = x0 - 320; x < 470; x += 160) {
      box(c, dark, x - 14, 0, 28, 175)
      strut(c, dark, x, 136, -46, 29, 13)
      strut(c, dark, x, 94, 40, -36, 12)
      for (let i = 0; i < 6; i++) {
        const a = x - 70 + i * 25
        const b = 31 + i * 23 % 33
        box(c, dark, a, b, 2, 33 + i * 7)
        oval(c, dark, a, b - 17, 30, 22)
        oval(c, rim, a + 1, b + 33 + i * 7, 4, 7)
      }
      // A breathing poison blossom with a luminous throat.
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3
        oval(c, rim, x + 39 + Math.cos(a) * (15 + pulse * 3), 78 + Math.sin(a) * 14, 10, 11)
      }
      oval(c, dark, x + 39, 78, 13, 12)
      oval(c, neon, x + 39, 78, 6, 5 + Math.round(pulse * 2))
    }
  } else if (stage === 6) {
    for (let i = 0; i < 6; i++) strut(c, '#72ffff0c', i * 90 - drift % 90, 0, -52, 120, 15)
    for (let x = -drift % 96; x < 430; x += 96) {
      oval(c, far, x, 151, 53, 40)
      box(c, far, x + 11, 89, 21, 56)
      box(c, rim, x + 14, 92, 15, 2)
    }
    for (let x = x0 - 640; x < 500; x += 320) {
      const y = 79 + pulse * 5
      strut(c, dark, x - 89, y - 21, 20, 36, 9)
      box(c, dark, x - 80, y - 5, 50, 10)
      box(c, dark, x - 9, y - 32, 30, 14)
      box(c, dark, x + 6, y - 44, 4, 14)
      box(c, neon, x + 9, y - 44, 6, 3)
      oval(c, dark, x, y, 65, 22)
      oval(c, rim, x + 39, y - 3, 17, 12)
      for (let i = 0; i < 5; i++) box(c, neon, x - 40 + i * 12, y - 6, 6, 4)
      for (let i = 0; i < 22; i++) box(c, '#7dfbff35', x + 60 + i * 4, y + i * (0.7 + pulse * 0.4), 4, i + 4)
      box(c, dark, x - 97, y - 3, 12, 6)
      oval(c, rim, x - 95, y, 2, 3 + Math.round(Math.abs(Math.sin(tick / 4)) * 10))
    }
  } else if (stage === 7) {
    for (let x = -drift % 104; x < 435; x += 104) {
      box(c, far, x - 4, 0, 17, 180)
      oval(c, far, x + 40, 87, 33, 33)
      for (let i = 0; i < 10; i++) {
        const a = tick / 60 + i * Math.PI / 5
        box(c, far, x + 34 + Math.cos(a) * 34, 81 + Math.sin(a) * 34, 12, 12)
      }
      oval(c, sky, x + 40, 87, 14, 14)
    }
    box(c, dark, 0, 41, 384, 10)
    for (let x = -82 + (Math.floor(tick / 3) - drift * 2) % 112; x < 430; x += 112) {
      // Incomplete torsos ride an overhead production line.
      box(c, dark, x - 6, 49, 12, 28)
      box(c, dark, x - 13, 68, 26, 25)
      box(c, rim, x - 10, 71, 20, 5)
      box(c, neon, x - 8, 81, 16, 3)
      box(c, dark, x - 21, 94, 42, 30)
      for (const d of [-1, 1]) {
        box(c, rim, x + d * 25 - 6, 94, 12, 15)
        box(c, dark, x + d * 25 - 4, 109, 8, 20)
        strut(c, rim, x + d * 16, 96, -d * 13, 12, 3)
        box(c, dark, x + d * 6, 124, 3, 10 + d * 4)
      }
      oval(c, neon, x, 111, 4, 4)
    }
  } else if (stage === 8) {
    for (let i = 0; i < 65; i++) box(c, i % 5 ? rim : neon, (i * 73 + 384 - drift % 384) % 384, i * i % 130, 1, 1)
    // Curved atmospheric limb and moving cloud belts.
    const center = 226 - Math.floor(camera / 32)
    for (let x = 0; x < 384; x += 4) {
      const y = 96 + (x - center) ** 2 / 980
      box(c, neon, x, y, 4, 5)
      box(c, rim, x, y + 5, 4, 118)
      box(c, far, x, y + 12 + Math.sin(x / 23 + tick / 90) * 5, 4, 112)
    }
    for (let x = x0 - 640; x < 520; x += 320) {
      const y = 65 + pulse * 3
      oval(c, dark, x, y, 96, 12)
      oval(c, dark, x, y - 9, 43, 14)
      box(c, rim, x - 72, y - 4, 144, 2)
      for (let i = -6; i <= 6; i++) box(c, (i + (tick >> 3)) % 4 ? rim : neon, x + i * 12 - 3, y + 2, 6, 2)
      for (let i = 0; i < 17; i++) box(c, '#ad88ff48', x - 8 - i, y + 12 + i * 4, 16 + 2 * i, 4)
      for (const d of [-1, 1]) {
        const a = x + d * 113
        strut(c, dark, a, y + 14, d * 20, 9, 5)
        box(c, dark, a - 10, y + 20, 25, 4)
        box(c, neon, a, y + 24, 5, 2)
      }
    }
  } else if (stage === 9) {
    for (let row = 0; row < 5; row++) {
      for (let x = -drift % 56 - (row % 2) * 28; x < 412; x += 56) {
        const y = 17 + row * 35
        for (let i = -4; i <= 4; i++) {
          const w = 25 - Math.max(0, Math.abs(i) - 1) * 5
          box(c, far, x - w, y + i * 4, w * 2, 4)
        }
        box(c, rim, x - 9, y - 13, 18, 2)
      }
    }
    for (let x = x0 - 320; x < 485; x += 320) {
      for (const d of [-1, 1]) {
        for (let i = 0; i < 38; i++) {
          const a = x + d * (56 + 12 * Math.sin(i / 5 + pulse))
          box(c, dark, a - 13, i * 5, 26, 5)
          box(c, rim, a, i * 5, 4, 5)
        }
        for (let j = 0; j < 5; j++) strut(c, dark, x + d * 65, 35 + j * 25, -d * 50, 35 - j * 17, 8)
      }
      oval(c, dark, x, 84, 47, 41)
      oval(c, rim, x, 84, 39, 29)
      const opening = Math.min(22, Math.abs((tick % 270) - 135) * 2)
      oval(c, neon, x, 84, 35, opening)
      if (opening > 3) {
        oval(c, dark, x + pulse * 13, 84, 8, opening)
        box(c, neon, x + pulse * 13 - 4, 81, 4, 3)
      }
    }
  } else {
    // The last transmitter sends expanding rings above a broken mountain chain.
    for (let x = -drift % 108; x < 476; x += 108) {
      for (let j = 0; j < 16; j++) box(c, far, x - j * 5, 88 + j * 4, j * 10 + 6, 80)
    }
    for (let x = x0 - 320; x < 490; x += 320) {
      for (let j = 0; j < 3; j++) {
        const r = 10 + (Math.floor(tick / 3) + j * 24) % 72
        for (let i = 0; i < 64; i++) {
          const a = i * Math.PI / 32
          box(c, j === 1 ? neon : rim, x + Math.cos(a) * r, 64 + Math.sin(a) * r, 2, 2)
        }
      }
      box(c, dark, x - 3, 64, 7, 113)
      for (const d of [-1, 1]) {
        strut(c, dark, x, 78, d * 34, 90, 5)
        for (let i = 0; i < 4; i++) strut(c, dark, x + d * (6 + i * 6), 91 + i * 17, -d * (18 + i * 12), 17, 3)
        for (let i = 0; i < 10; i++) {
          const y = 95 - i * i / 4
          box(c, dark, x + d * i * 4 - 3, y, 7, 7)
          box(c, neon, x + d * i * 4 - 3, y, 6, 2)
        }
      }
      oval(c, neon, x, 64, 5 + Math.round(pulse * 2), 6)
    }
  }

  // A low, dark foreground keeps the playable lane readable against the skyline.
  box(c, dark, 0, 172, 384, 44)
  for (let x = -Math.floor(camera * 0.52) % 96; x < 384; x += 96) {
    if (stage === 4 || stage === 6 || stage === 9) {
      for (let i = 0; i < 5; i++) oval(c, dark, x + i * 20, 174, 15, 7 + i * 11 % 19)
    } else {
      box(c, dark, x, 153, 19, 19)
      box(c, dark, x, 159, 96, 3)
      box(c, rim, x + 3, 156, 8, 2)
    }
  }
  const rain = stage === 2
  for (let i = 0; i < 34; i++) {
    const x = (i * 113 - Math.floor(camera * 0.4 + tick / 8) % 384 + 384) % 384
    const y = (i * 71 + (rain ? tick * 2 : -Math.floor(tick / (3 + i % 5))) % 178 + 178) % 178
    if (stage === 6 || stage === 3) {
      box(c, rim, x, y, 3, 3)
      box(c, neon, x, y, 1, 1)
    } else box(c, i % 4 ? rim : neon, x, y, stage === 5 ? 9 : 1, rain ? 5 : 1)
  }
  c.restore()
}

export function biomeFloor(c: Canvas, stage: number, x: number, y: number, w: number, h: number, tick: number): void {
  const [, , far, dark, rim, neon] = colors[stage - 2]
  c.save()
  // Keep the tile phase in world coordinates, even at clipped edges and gaps.
  const bounds = new Path2D()
  bounds.rect(x, y, w, h)
  c.clip(bounds)
  box(c, '#090f20', x, y, w, h)
  box(c, rim, x, y, w, 6)
  box(c, neon, x, y, w, 2)
  for (let a = Math.floor(x / 32) * 32; a < x + w; a += 32) {
    box(c, dark, a, y + 2, 2, 4)
    box(c, dark, a + 1, y + 8, 30, 26)
    if (stage === 2) {
      for (let i = 0; i < 3; i++) box(c, far, a + (i % 2) * 10, y + 8 + i * 8, 18, 6)
      strut(c, '#090f20', a + 6, y + 3, 12, 11, 2)
    } else if (stage === 3 || stage === 8) {
      box(c, far, a + 3, y + 10, 26, 18)
      if (stage === 3) {
        box(c, dark, a + 6, y + 12, 20, 14)
        box(c, neon, a + 8, y + 15, 4, 2)
      } else {
        for (let i = 0; i < 4; i++) box(c, dark, a + 5 + i * 6, y + 11, 2, 16)
        box(c, rim, a + 3, y + 18, 26, 1)
      }
    } else if (stage === 4 || stage === 9) {
      for (let i = 0; i < 4; i++) {
        const depth = 4 + Math.abs(a + i * 13) % 15
        box(c, far, a + i * 8, y + 6, 7, depth)
        box(c, rim, a + i * 8, y + 5, 5, depth >> 1)
        if (stage === 9) oval(c, rim, a + i * 8, y + depth + 5, 3, 4)
      }
    } else if (stage === 5) {
      oval(c, far, a + 16, y + 21, 12, 12)
      oval(c, dark, a + 16, y + 21, 8, 8)
      box(c, rim, a + 14 + Math.cos(tick / 5) * 5, y + 19 + Math.sin(tick / 5) * 5, 4, 4)
    } else if (stage === 6) {
      box(c, far, a, y + 12, 32, 13)
      box(c, rim, a, y + 14, 32, 2)
      box(c, dark, a + 4, y + 10, 6, 17)
      box(c, rim, a + 5, y + 11, 2, 14)
    } else if (stage === 7) {
      for (let i = 0; i < 2; i++) strut(c, rim, a + i * 16, y + 17, 9, -9, 4)
      box(c, far, a + 1, y + 24, 30, 3)
    } else {
      for (const d of [-1, 1]) strut(c, rim, a + 14, y + 23, d * 11, -12, 3)
      box(c, neon, a + 14, y + 12, 3, 5)
    }
  }
  c.restore()
}
