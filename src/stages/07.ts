import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map07() {
  const width=7150
  return {
    width,
    solids:[
      platform(0,180,width),
      // Recepción de chasis: dos carros entre muelles de descarga.
      crate(210),platform(250,130,100,'oneway'),platform(398,94,96,'moving'),
      platform(540,82,186,'oneway'),platform(774,104,92,'moving'),
      platform(910,130,138,'oneway'),crate(1080),crate(1120),

      // Línea de brazos y cabina del primer operario.
      platform(1370,130,150,'oneway'),platform(1550,88,160,'oneway'),crate(1630),
      platform(1756,94,112,'moving'),platform(1915,130,180,'oneway'),
      crate(2200),platform(2240,130,102,'oneway'),platform(2365,86,124,'oneway'),

      // Soldadura: tres estaciones a la misma altura sobre la vía de carga.
      platform(2680,130,110,'oneway'),platform(2810,90,108,'oneway'),crate(2860),
      platform(2964,90,102,'moving'),platform(3112,90,116,'oneway'),
      platform(3274,90,102,'moving'),platform(3422,90,108,'oneway'),crate(3480),
      platform(3550,130,148,'oneway'),crate(3720),

      // Control óptico y segunda cabina de rescate.
      platform(3980,130,122,'oneway'),platform(4148,102,124,'moving'),
      platform(4320,72,134,'oneway'),crate(4380),platform(4480,116,94,'oneway'),
      platform(4640,130,164,'oneway'),platform(4830,86,106,'oneway'),crate(4980),

      // Despacho: carros en escalera y pasarela de pruebas antes del núcleo.
      platform(5260,130,122,'oneway'),platform(5430,104,112,'moving'),crate(5470),
      platform(5590,76,156,'oneway'),platform(5794,104,110,'moving'),
      platform(5950,130,120,'oneway'),crate(6100),crate(6140),
      platform(6170,130,110,'oneway'),platform(6300,88,126,'oneway'),
      platform(6700,130,120,'oneway'),platform(6900,130,112,'oneway')
    ],
    items:[
      item('speed',130),item('shield',620,72),item('checkpoint',650),
      item('life',970,120),item('checkpoint',1300),item('shield',1340),
      item('speed',1600,78),item('checkpoint',1950),item('rescue',2020,120),
      item('life',2420,76),item('checkpoint',2600),item('speed',2650),
      item('shield',3170,80),item('checkpoint',3250),item('life',3620,120),
      item('checkpoint',3900),item('shield',3950),item('speed',4390,62),
      item('checkpoint',4550),item('rescue',4720,120),item('life',4880,76),
      item('checkpoint',5200),item('speed',5240),item('shield',5670,66),
      item('checkpoint',5850),item('life',6010,120),item('speed',6360,78),
      item('checkpoint',6500),item('life',6550),item('shield',6650),item('exit',width-60)
    ],
    enemies:[
      enemy('zombie',300),enemy('soldier',478),enemy('drone',822,106),enemy('alien',1000),
      enemy('soldier',1150),enemy('alien',1470),enemy('drone',1590,70),enemy('soldier',1770),
      enemy('zombie',2160),enemy('sentinel',2380),enemy('soldier',2780),enemy('drone',2950,112),
      enemy('alien',3080),enemy('zombie',3410),enemy('soldier',3580),enemy('drone',3720,82),
      enemy('sentinel',4080),enemy('alien',4230),enemy('drone',4370,102),
      enemy('soldier',4770),enemy('zombie',4940),enemy('alien',5040),
      enemy('drone',5370,86),enemy('soldier',5530),enemy('alien',5680),
      enemy('zombie',6000),enemy('drone',6160,102),enemy('sentinel',6310),
      {...enemy('cyborg',width-290),hp:30}
    ],
    reinforcements:[
      ...reinforcements(750,1060),...reinforcements(1530,2240),...reinforcements(2860,3490),
      ...reinforcements(4140,4870),...reinforcements(5410,6030)
    ]
  }
}
