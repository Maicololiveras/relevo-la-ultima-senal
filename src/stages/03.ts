import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map03() {
  const width=5900
  return {
    width,
    solids:[
      platform(0,180,width),
      // Descontaminación y pasarela de observación.
      crate(168),platform(226,130,164,'oneway'),crate(450),
      platform(710,130,120,'oneway'),platform(875,90,164,'oneway'),
      platform(1090,116,104,'moving'),

      // Cámara de aislamiento: primer rescate y cruce sobre las cubas.
      crate(1430),platform(1490,130,210,'oneway'),crate(1750),
      platform(2020,132,112,'oneway'),platform(2180,94,112,'moving'),
      platform(2350,82,170,'oneway'),

      // Cultivos: dos celdas bajas y una pasarela escalonada.
      crate(2710),platform(2740,130,130,'oneway'),crate(2910),
      platform(2960,130,138,'oneway'),crate(3120),
      platform(3310,130,138,'oneway'),platform(3480,84,198,'oneway'),
      platform(3730,122,96,'moving'),

      // Cuarentena final y pasarela suspendida hasta la esclusa.
      crate(4020),platform(4080,130,220,'oneway'),crate(4340),
      platform(4600,130,116,'oneway'),platform(4760,88,128,'moving'),
      platform(4940,88,156,'oneway'),crate(5030),
      platform(5430,130,116,'oneway'),platform(5670,130,116,'oneway')
    ],
    items:[
      item('speed',110),item('shield',310,120),item('checkpoint',650),
      item('life',970,80),item('checkpoint',1300),item('rescue',1600,120),
      item('checkpoint',1950),item('shield',2010),item('speed',2440,72),
      item('checkpoint',2600),item('life',3010,120),item('checkpoint',3250),
      item('shield',3580,74),item('checkpoint',3900),item('rescue',4190,120),
      item('checkpoint',4550),item('speed',4660,120),item('life',5020,78),
      item('checkpoint',5200),item('life',5270),item('shield',5360),item('exit',width-60)
    ],
    enemies:[
      enemy('zombie',240),enemy('alien',400),enemy('soldier',890),enemy('drone',1080,86),
      enemy('zombie',1510),enemy('alien',1690),enemy('drone',2180,76),enemy('soldier',2380),
      enemy('alien',2810),enemy('zombie',2970),enemy('zombie',3070),
      enemy('soldier',3480),enemy('drone',3660,108),
      enemy('alien',4110),enemy('soldier',4310),enemy('drone',4770,68),enemy('sentinel',4960),
      {...enemy('cyborg',width-290),hp:22}
    ],
    reinforcements:[
      ...reinforcements(800,1550),...reinforcements(2270,2840),
      ...reinforcements(3410,4200),...reinforcements(4700,4890)
    ]
  }
}
