import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map04() {
  const width=6380
  return {
    width,
    solids:[
      platform(0,180,width),
      // Raíces: subida corta al primer sendero entre las copas.
      platform(164,130,116,'oneway'),crate(242),platform(308,92,180,'oneway'),
      platform(520,122,92,'oneway'),platform(748,130,132,'oneway'),
      platform(906,86,158,'oneway'),crate(972),platform(1090,114,112,'oneway'),

      // Primera barranca: una liana cruza hasta el refugio.
      platform(1370,130,116,'oneway'),platform(1514,90,126,'oneway'),
      platform(1680,96,112,'moving'),crate(1740),platform(1832,130,172,'oneway'),
      platform(2036,88,146,'oneway'),platform(2210,72,134,'oneway'),
      crate(2290),platform(2376,114,112,'oneway'),

      // Claro contaminado: escalones bajos y una copa aislada.
      crate(2720),platform(2780,130,104,'oneway'),platform(2916,84,160,'oneway'),
      platform(3104,130,92,'oneway'),platform(3340,128,134,'oneway'),
      platform(3514,94,100,'moving'),platform(3654,78,126,'oneway'),crate(3710),

      // Barranca doble: dos lianas y un islote sobre la ruta de los cazadores.
      platform(3960,130,128,'oneway'),platform(4116,86,120,'oneway'),
      platform(4276,94,100,'moving'),crate(4320),platform(4416,108,132,'oneway'),
      platform(4588,88,116,'moving'),platform(4744,130,168,'oneway'),
      platform(4940,90,134,'oneway'),crate(5020),

      // Descenso al cubil: última reserva en altura y espacio para esquivar.
      platform(5260,130,100,'oneway'),platform(5390,96,104,'oneway'),
      platform(5520,68,122,'oneway'),crate(5570),platform(5670,116,104,'oneway'),
      platform(5940,130,112,'oneway'),platform(6140,130,108,'oneway')
    ],
    items:[
      item('speed',116),item('shield',412,82),item('checkpoint',640),
      item('life',1000,76),item('checkpoint',1280),item('shield',1330),
      item('rescue',1896,120),item('checkpoint',1940),item('speed',2260,62),
      item('life',2530),item('checkpoint',2590),item('shield',2996,74),
      item('checkpoint',3240),item('speed',3290),item('life',3716,68),
      item('checkpoint',3890),item('shield',3950),item('speed',4480,98),
      item('checkpoint',4540),item('rescue',4828,120),item('life',5000,80),
      item('checkpoint',5190),item('speed',5240),item('shield',5580,58),
      item('checkpoint',5840),item('life',5890),item('shield',5950),item('exit',width-60)
    ],
    enemies:[
      enemy('zombie',330),enemy('alien',476),enemy('alien',804),enemy('drone',946,100),
      enemy('soldier',1100),enemy('alien',1450),enemy('zombie',1620),enemy('drone',1770,112),
      enemy('alien',2100),enemy('soldier',2230),enemy('alien',2410),
      enemy('zombie',2780),enemy('drone',2900,86),enemy('alien',3060),
      enemy('soldier',3400),enemy('alien',3550),enemy('drone',3700,116),
      enemy('alien',4050),enemy('alien',4190),enemy('soldier',4370),
      enemy('drone',4700,94),enemy('alien',4860),enemy('zombie',4980),
      enemy('alien',5350),enemy('drone',5470,108),enemy('sentinel',5660),
      {...enemy('beast',width-290),hp:24}
    ],
    reinforcements:[
      ...reinforcements(850,1540),...reinforcements(2150,2800),
      ...reinforcements(3480,4240),...reinforcements(4730,5410)
    ]
  }
}
