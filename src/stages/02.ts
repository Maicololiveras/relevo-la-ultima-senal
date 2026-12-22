import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map02() {
  const width=6240
  const boss=enemy('beast',width-290)
  boss.hp=22
  return {
    width,
    solids:[
      platform(0,180,width),
      // Avenida: barricadas dobles y primer balcón de tiro.
      crate(188),crate(208),platform(244,130,112,'oneway'),
      platform(370,88,210,'oneway'),crate(486),
      platform(742,132,96,'oneway'),platform(880,98,92,'moving'),
      platform(1012,130,176,'oneway'),crate(1090),crate(1110),
      // Mercado: el toldo del primer rescate lleva a la torre del reloj.
      crate(1420),platform(1480,130,172,'oneway'),
      platform(1666,90,196,'oneway'),platform(1770,48,88,'oneway'),
      platform(2070,130,124,'oneway'),crate(2130),crate(2150),
      platform(2236,86,96,'moving'),platform(2370,124,112,'oneway'),
      // Torres gemelas con una pasarela móvil entre las azoteas.
      platform(2680,132,112,'oneway'),platform(2800,90,144,'oneway'),
      platform(2900,48,108,'oneway'),crate(2930),
      platform(3050,52,96,'moving'),platform(3188,48,116,'oneway'),
      platform(3270,90,226,'oneway'),platform(3508,130,126,'oneway'),
      crate(3580),crate(3600),crate(3720),
      // Hospital: segunda evacuación y balcones escalonados.
      platform(4000,130,180,'oneway'),crate(4230),
      platform(4250,132,116,'oneway'),platform(4380,84,210,'oneway'),
      crate(4800),crate(4820),platform(4860,132,120,'oneway'),
      platform(5020,96,104,'moving'),platform(5160,128,150,'oneway'),
      // Plaza abierta frente a la última barricada.
      crate(5410),crate(5430),platform(5480,130,118,'oneway'),
      platform(5770,130,108,'oneway'),platform(6020,130,100,'oneway')
    ],
    items:[
      item('speed',298,120),item('checkpoint',650),item('shield',770),
      item('life',1140,120),item('checkpoint',1300),item('rescue',1550,120),
      item('shield',1814,38),item('checkpoint',1950),item('speed',2100),
      item('life',2430,114),item('checkpoint',2600),item('shield',2950,38),
      item('checkpoint',3200),item('life',3240,38),item('speed',3680),
      item('checkpoint',3920),item('rescue',4100,120),item('shield',4300),
      item('checkpoint',4640),item('speed',4920,122),item('checkpoint',5280),
      item('life',5540,120),item('checkpoint',5660),item('shield',5700),
      item('exit',width-60)
    ],
    enemies:[
      enemy('zombie',270),enemy('soldier',494,88),
      enemy('alien',840),enemy('drone',1030,86),enemy('zombie',1160),
      enemy('zombie',1470),enemy('soldier',1780,90),
      enemy('soldier',2170),enemy('alien',2400),
      enemy('drone',2770,82),enemy('zombie',2980),
      enemy('soldier',3410,90),enemy('alien',3660),
      enemy('zombie',4050),enemy('alien',4280),enemy('soldier',4500,84),
      enemy('soldier',4900),enemy('drone',5100,70),enemy('zombie',5480),boss
    ],
    reinforcements:[...reinforcements(930,2260),...reinforcements(3070,4160)]
  }
}
