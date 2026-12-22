import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map08() {
  const width=7290
  return {
    width,
    solids:[
      platform(0,180,width),
      // Esclusa de lanzamiento: la rampa se abre en dos pistas de vuelo.
      platform(136,134,126,'oneway'),platform(286,96,150,'oneway'),crate(322),
      platform(456,128,112,'oneway'),platform(730,130,142,'oneway'),
      platform(904,86,138,'moving'),crate(946),platform(1070,118,152,'oneway'),

      // Primer transbordador y cápsula de rescate en el muelle fijo.
      platform(1390,136,144,'oneway'),platform(1558,94,130,'oneway'),
      platform(1724,74,118,'moving'),crate(1764),platform(1868,110,100,'oneway'),
      platform(2060,130,194,'oneway'),platform(2280,88,152,'oneway'),
      crate(2340),platform(2460,132,104,'oneway'),

      // Paneles solares: dos hileras escalonadas frente al ala de drones.
      platform(2710,132,132,'oneway'),platform(2864,90,168,'oneway'),
      platform(3010,138,176,'oneway'),crate(3054),platform(3060,64,138,'oneway'),
      platform(3376,130,126,'oneway'),platform(3530,96,126,'moving'),
      platform(3684,68,166,'oneway'),platform(3730,130,148,'oneway'),crate(3800),

      // Antenas y segundo muelle: descenso al costado de la cápsula.
      platform(4040,134,118,'oneway'),platform(4180,94,124,'oneway'),
      crate(4228),platform(4330,62,130,'oneway'),platform(4486,102,116,'oneway'),
      platform(4696,132,138,'moving'),platform(4860,90,128,'oneway'),
      crate(4930),platform(5012,130,192,'oneway'),

      // Última escolta y balcones de la cubierta de mando.
      platform(5360,132,140,'oneway'),platform(5522,92,166,'oneway'),
      platform(5716,78,116,'moving'),crate(5760),platform(5854,122,104,'oneway'),
      platform(6030,134,126,'oneway'),platform(6180,96,140,'oneway'),
      crate(6254),platform(6344,130,160,'oneway'),
      platform(6710,130,128,'oneway'),platform(6900,100,140,'oneway'),
      platform(7096,130,102,'oneway')
    ],
    items:[
      item('speed',194,124),item('checkpoint',660),item('shield',722),
      item('life',1146,108),item('checkpoint',1320),item('speed',1620,84),
      item('checkpoint',1980),item('rescue',2156,120),item('shield',2356,78),
      item('checkpoint',2640),item('life',2700),item('speed',3128,54),
      item('checkpoint',3300),item('shield',3438,120),item('life',3768,58),
      item('checkpoint',3960),item('speed',4394,52),item('checkpoint',4620),
      item('shield',4678),item('rescue',5108,120),item('checkpoint',5280),
      item('life',5428,122),item('speed',5604,82),item('checkpoint',5940),
      item('shield',6002),item('life',6250,86),item('checkpoint',6600),
      item('life',6660),item('shield',6730),item('exit',width-60)
    ],
    enemies:[
      enemy('soldier',256),enemy('drone',420,114),
      enemy('drone',860,88),enemy('alien',1010),enemy('drone',1110,122),
      enemy('soldier',1530),enemy('drone',1660,116),enemy('alien',1810),
      enemy('drone',2220,84),enemy('zombie',2300),enemy('soldier',2450),
      enemy('drone',2840,120),enemy('drone',2960,72),enemy('drone',3100,112),
      enemy('alien',3500),enemy('drone',3620,76),enemy('sentinel',3750),
      enemy('drone',4160,108),enemy('soldier',4300),enemy('drone',4420,82),
      enemy('alien',4820),enemy('drone',4950,116),enemy('zombie',5070),
      enemy('drone',5470,88),enemy('drone',5590,124),enemy('soldier',5740),
      enemy('drone',6140,96),enemy('sentinel',6290),enemy('drone',6400,76),
      {...enemy('beast',width-290),hp:32}
    ],
    reinforcements:[
      ...reinforcements(846,1080),...reinforcements(1510,1740),
      ...reinforcements(2180,2410),...reinforcements(3480,3700),
      ...reinforcements(4150,4370),...reinforcements(5460,5690)
    ]
  }
}
