import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map06() {
  const width=6480
  return {
    width,
    solids:[
      platform(0,180,width),
      // Doble esclusa de entrada: pasarelas sobre las compuertas de carga.
      crate(214),platform(192,130,128,'oneway'),platform(368,98,94,'moving'),
      platform(506,130,102,'oneway'),crate(566),
      crate(778),platform(752,130,110,'oneway'),platform(882,88,198,'oneway'),
      platform(1100,130,112,'oneway'),crate(1160),

      // Tanque de muestras: tres alturas y una cámara de rescate al pie.
      platform(1380,130,164,'oneway'),platform(1460,88,126,'oneway'),
      platform(1550,50,164,'oneway'),crate(1620),platform(1690,90,118,'oneway'),
      platform(1760,130,146,'oneway'),
      platform(2010,130,130,'oneway'),platform(2190,102,112,'moving'),
      platform(2348,80,156,'oneway'),crate(2390),crate(2430),

      // Conducto de presión: dos carros enlazan las válvulas centrales.
      platform(2660,130,138,'oneway'),crate(2740),platform(2840,100,100,'moving'),
      platform(2984,88,172,'oneway'),platform(3200,100,100,'moving'),
      platform(3348,130,138,'oneway'),crate(3420),
      platform(3530,130,96,'oneway'),platform(3640,86,154,'oneway'),crate(3720),

      // Tanques gemelos: la galería superior conecta ambos laboratorios.
      platform(3960,130,160,'oneway'),platform(4020,88,136,'oneway'),
      platform(4110,48,138,'oneway'),crate(4180),platform(4290,48,106,'moving'),
      platform(4440,48,140,'oneway'),platform(4540,88,128,'oneway'),
      platform(4610,130,166,'oneway'),
      crate(4860),platform(4830,130,108,'oneway'),platform(4950,92,154,'oneway'),

      // Esclusa de evacuación y acceso elevado al Nido tras la bestia.
      crate(5330),platform(5300,130,116,'oneway'),platform(5460,96,106,'moving'),
      platform(5610,130,140,'oneway'),crate(5700),
      platform(6010,130,114,'oneway'),platform(width-214,130,122,'oneway')
    ],
    items:[
      item('speed',106),item('shield',548,120),item('checkpoint',650),
      item('life',984,78),item('checkpoint',1300),item('shield',1340),
      item('speed',1630,40),item('rescue',1830,120),item('checkpoint',1950),
      item('life',2070,120),item('shield',2460,70),item('checkpoint',2600),
      item('speed',2640),item('life',3060,78),item('checkpoint',3250),
      item('shield',3400,120),item('speed',3710,76),item('checkpoint',3900),
      item('life',3950),item('shield',4180,38),item('speed',4510,38),
      item('checkpoint',4550),item('rescue',4690,120),item('life',5020,82),
      item('checkpoint',5200),item('shield',5250),item('speed',5670,120),
      item('checkpoint',5850),item('life',5900),item('shield',5980),
      item('secret',width-154,120),item('exit',width-60)
    ],
    enemies:[
      enemy('soldier',318),enemy('zombie',470),enemy('drone',834,102),
      enemy('alien',986),enemy('soldier',1130),enemy('zombie',1470),
      enemy('drone',1580,78),enemy('alien',1730),enemy('soldier',2130),
      enemy('drone',2280,110),enemy('sentinel',2350),enemy('alien',2790),
      enemy('soldier',2950),enemy('drone',3080,72),enemy('zombie',3390),
      enemy('alien',3540),enemy('soldier',3680),enemy('drone',4060,108),
      enemy('sentinel',4210),enemy('alien',4370),enemy('zombie',4740),
      enemy('drone',4870,84),enemy('soldier',5030),enemy('alien',5380),
      enemy('drone',5510,112),enemy('sentinel',5660),
      {...enemy('beast',width-290),hp:28}
    ],
    reinforcements:[
      ...reinforcements(824,1500),...reinforcements(2190,2820),
      ...reinforcements(3510,4290),...reinforcements(4880,5530)
    ]
  }
}
