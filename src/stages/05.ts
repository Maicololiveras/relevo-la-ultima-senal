import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map05() {
  const width=6460
  return {
    width,
    solids:[
      platform(0,180,width),
      // Furgón de cola: estribo, dos techos y un salto al vagón de escolta.
      platform(150,130,112,'oneway'),crate(225),platform(290,92,210,'oneway'),
      platform(540,92,208,'oneway'),platform(790,130,168,'oneway'),crate(904),
      platform(990,90,192,'oneway'),

      // Coches de pasajeros: pasarela móvil hasta el primer rescate.
      platform(1350,130,150,'oneway'),platform(1530,88,196,'oneway'),crate(1610),
      platform(1778,106,108,'moving'),platform(1940,130,224,'oneway'),
      platform(2196,90,166,'oneway'),crate(2270),platform(2400,130,112,'oneway'),

      // Cisternas: tres saltos cortos sobre la patrulla del pasillo.
      platform(2650,130,104,'oneway'),platform(2780,94,146,'oneway'),crate(2840),
      platform(2960,78,146,'oneway'),platform(3142,94,146,'oneway'),
      platform(3324,78,146,'oneway'),crate(3400),platform(3520,106,102,'moving'),
      platform(3670,130,162,'oneway'),

      // Vagón hospital y plataformas de carga entre los coches blindados.
      platform(3960,130,204,'oneway'),crate(4060),platform(4190,88,204,'oneway'),
      platform(4440,104,114,'moving'),platform(4604,130,208,'oneway'),
      platform(4840,90,216,'oneway'),crate(4950),

      // Ténder y cabina: descenso al puesto de mando.
      platform(5240,130,118,'oneway'),crate(5320),platform(5386,92,166,'oneway'),
      platform(5600,92,114,'moving'),platform(5760,130,170,'oneway'),
      platform(6040,130,110,'oneway'),platform(6270,130,112,'oneway')
    ],
    items:[
      item('speed',110),item('shield',448,82),item('checkpoint',650),
      item('life',1100,80),item('checkpoint',1300),item('shield',1350),
      item('speed',1640,78),item('checkpoint',1950),item('rescue',2050,120),
      item('life',2450,120),item('checkpoint',2600),item('speed',2650),
      item('shield',3030,68),item('checkpoint',3250),item('life',3400,68),
      item('checkpoint',3900),item('life',3950),item('speed',4290,78),
      item('checkpoint',4550),item('rescue',4700,120),item('shield',4980,80),
      item('checkpoint',5200),item('speed',5250),item('life',5490,82),
      item('checkpoint',5850),item('life',5900),item('shield',5970),item('exit',width-60)
    ],
    enemies:[
      enemy('soldier',320),enemy('soldier',480),enemy('drone',830,94),enemy('alien',1040),
      enemy('soldier',1480),enemy('zombie',1680),enemy('drone',1750,74),
      enemy('soldier',2170),enemy('soldier',2380),enemy('alien',2780),
      enemy('drone',2920,112),enemy('soldier',3060),enemy('soldier',3440),
      enemy('drone',3590,68),enemy('zombie',3710),enemy('alien',4100),
      enemy('soldier',4320),enemy('soldier',4780),enemy('drone',4900,104),
      enemy('alien',5030),enemy('soldier',5400),enemy('soldier',5610),
      {...enemy('cyborg',width-290),hp:26}
    ],
    reinforcements:[
      ...reinforcements(850,1130),...reinforcements(1540,2310),
      ...reinforcements(2860,3500),...reinforcements(4210,4870),...reinforcements(5440,5650)
    ]
  }
}
