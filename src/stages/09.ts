import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map09() {
  const width=7820
  return {
    width,
    solids:[
      platform(0,180,width),
      // Mandíbulas: dos arcos de quitina sobre la entrada.
      platform(146,134,116,'oneway'),crate(278),platform(296,94,126,'oneway'),
      platform(454,130,96,'oneway'),platform(748,130,154,'oneway'),
      platform(944,84,112,'moving'),crate(1010),platform(1100,124,126,'oneway'),

      // Primera cámara de cría: la rama baja conduce al capullo.
      platform(1390,134,120,'oneway'),platform(1536,92,156,'oneway'),
      crate(1570),platform(1610,130,206,'oneway'),platform(1720,70,98,'oneway'),
      platform(2010,128,104,'moving'),platform(2150,88,148,'oneway'),
      crate(2260),platform(2324,126,172,'oneway'),

      // Branquias: los dos conductos se juntan bajo el segundo nido.
      platform(2690,132,112,'oneway'),platform(2830,90,118,'oneway'),
      platform(2870,138,198,'oneway'),crate(3000),platform(2990,78,112,'moving'),
      platform(3140,118,126,'oneway'),platform(3360,132,178,'oneway'),
      crate(3520),platform(3570,84,160,'oneway'),platform(3760,130,90,'oneway'),

      // Seno pulsátil y galería larga de membranas.
      platform(4000,128,120,'oneway'),platform(4160,92,132,'moving'),
      crate(4230),platform(4330,130,136,'oneway'),platform(4610,136,102,'oneway'),
      platform(4740,100,100,'oneway'),platform(4860,64,164,'oneway'),
      platform(4810,138,194,'oneway'),crate(4920),platform(5050,112,116,'oneway'),

      // Segundo capullo y último enjambre antes del núcleo.
      platform(5310,130,210,'oneway'),platform(5550,86,142,'oneway'),
      crate(5610),platform(5720,132,110,'oneway'),platform(5920,134,128,'oneway'),
      platform(6090,90,120,'moving'),crate(6160),platform(6250,122,158,'oneway'),
      platform(6570,130,130,'oneway'),platform(6720,84,184,'oneway'),
      platform(6780,138,172,'oneway'),crate(6860),platform(6930,102,116,'oneway'),
      platform(7330,130,132,'oneway')
    ],
    items:[
      item('speed',198,124),item('checkpoint',650),item('shield',706),
      item('life',1160,114),item('checkpoint',1300),item('rescue',1680,120),
      item('speed',1770,60),item('checkpoint',1950),item('life',2220,78),
      item('checkpoint',2600),item('shield',2660),item('speed',2890,80),
      item('checkpoint',3250),item('life',3440,122),item('checkpoint',3900),
      item('shield',4060,118),item('speed',4400,120),item('checkpoint',4550),
      item('life',4940,54),item('checkpoint',5200),item('rescue',5410,120),
      item('shield',5630,76),item('checkpoint',5850),item('life',5900),
      item('speed',6330,112),item('checkpoint',6500),item('shield',6810,74),
      item('checkpoint',7150),item('life',7210),item('shield',7280),item('exit',width-60)
    ],
    enemies:[
      enemy('alien',242),enemy('zombie',408),enemy('drone',490,96),
      enemy('soldier',854),enemy('alien',1070),enemy('zombie',1140),
      enemy('drone',1480,80),enemy('alien',1620),enemy('soldier',1780),
      enemy('zombie',2110),enemy('alien',2290),enemy('drone',2410,110),
      enemy('alien',2770),enemy('soldier',2920),enemy('alien',3060),
      enemy('drone',3420,88),enemy('zombie',3550),enemy('sentinel',3700),
      enemy('alien',4090),enemy('drone',4200,106),enemy('soldier',4360),
      enemy('zombie',4730),enemy('alien',4870),enemy('drone',5020,82),
      enemy('soldier',5370),enemy('alien',5540),enemy('zombie',5670),
      enemy('drone',6020,94),enemy('alien',6190),enemy('soldier',6330),
      enemy('alien',6660),enemy('drone',6780,100),enemy('sentinel',6950),
      {...enemy('cyborg',width-290),hp:34}
    ],
    reinforcements:[
      ...reinforcements(810,1070),...reinforcements(1510,1770),
      ...reinforcements(2760,3020),...reinforcements(4070,4350),
      ...reinforcements(5350,5630),...reinforcements(6640,6930)
    ]
  }
}
