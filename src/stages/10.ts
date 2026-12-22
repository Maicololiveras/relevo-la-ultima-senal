import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map10() {
  const width=8300
  return {
    width,
    solids:[
      // Andén y ciudad: del vagón a una escalera de azoteas.
      platform(0,180,width),crate(218),platform(240,130,126,'moving'),
      platform(390,96,160,'oneway'),platform(742,134,106,'oneway'),crate(862),
      platform(874,94,112,'oneway'),platform(1010,62,142,'oneway'),
      platform(1176,112,102,'oneway'),

      // Laboratorio y selva: enfermería, muestras suspendidas y copas bajas.
      platform(1390,130,190,'oneway'),crate(1610),platform(1620,88,130,'moving'),
      platform(1790,80,104,'oneway'),platform(2040,134,98,'oneway'),
      platform(2156,96,134,'oneway'),crate(2220),platform(2312,126,98,'oneway'),
      platform(2434,82,108,'oneway'),

      // Convoy y base submarina: dos vagones entre las rampas y un dique.
      platform(2670,130,112,'oneway'),crate(2800),platform(2820,116,148,'moving'),
      platform(2990,116,150,'moving'),platform(3178,130,90,'oneway'),
      platform(3390,132,204,'oneway'),platform(3500,84,178,'oneway'),
      crate(3680),platform(3702,132,122,'oneway'),

      // Fundición y órbita: cadena de montaje y ascenso al muelle orbital.
      crate(3990),platform(4014,130,120,'oneway'),platform(4170,88,124,'moving'),
      crate(4300),platform(4330,128,132,'oneway'),platform(4620,134,110,'oneway'),
      platform(4750,94,128,'oneway'),platform(4914,56,148,'moving'),
      platform(5100,106,144,'oneway'),

      // Colmena: cámaras superpuestas y último refugio.
      platform(5340,130,204,'oneway'),platform(5450,82,156,'oneway'),crate(5620),
      platform(5638,124,110,'oneway'),platform(5770,88,122,'oneway'),
      platform(5910,130,176,'oneway'),crate(6130),platform(6140,86,146,'moving'),

      // La última señal: asedio en dos líneas, antena y pista de extracción.
      platform(6490,132,164,'oneway'),crate(6670),platform(6686,90,170,'oneway'),
      platform(6876,130,110,'oneway'),crate(7160),platform(7190,130,118,'moving'),
      platform(7340,92,154,'oneway'),crate(7520),platform(7830,130,124,'oneway'),
      platform(8050,130,120,'oneway')
    ],
    items:[
      item('speed',120),item('shield',470,86),item('checkpoint',650),
      item('life',1080,52),item('checkpoint',1300),item('rescue',1480,120),
      item('speed',1840,70),item('checkpoint',1950),item('life',2010),
      item('shield',2490,72),item('checkpoint',2600),item('speed',2720,120),
      item('checkpoint',3300),item('shield',3360),item('life',3610,74),
      item('checkpoint',3900),item('speed',4390,118),item('checkpoint',4540),
      item('life',4600),item('shield',4988,46),item('checkpoint',5230),
      item('speed',5390,120),item('life',5830,78),item('checkpoint',5880),
      item('rescue',6000,120),item('checkpoint',6430),item('shield',6480),
      item('life',6770,80),item('checkpoint',7070),item('speed',7120),
      item('shield',7420,82),item('checkpoint',7700),item('life',7740),
      item('shield',7790),item('exit',width-60)
    ],
    enemies:[
      enemy('zombie',270),enemy('zombie',454),enemy('soldier',816),enemy('drone',1010,106),
      enemy('zombie',1140),enemy('alien',1540),enemy('soldier',1780),
      enemy('zombie',2110),enemy('alien',2300),enemy('drone',2440,90),
      enemy('soldier',2760),enemy('drone',2920,112),enemy('soldier',3100),
      enemy('alien',3480),enemy('drone',3630,74),enemy('alien',3760),
      enemy('soldier',4060),enemy('sentinel',4350),enemy('drone',4700,105),
      enemy('soldier',4870),enemy('drone',5050,70),enemy('alien',5400),
      enemy('alien',5530),enemy('zombie',5700),enemy('drone',6050,98),enemy('alien',6240),
      enemy('soldier',6600),enemy('zombie',6740),enemy('sentinel',6890),
      enemy('alien',7240),enemy('drone',7360,104),enemy('soldier',7500),
      {...enemy('beast',width-290),hp:36}
    ],
    reinforcements:[
      ...reinforcements(410,880),...reinforcements(1630,2210),
      ...reinforcements(2860,3550),...reinforcements(4160,4930),
      ...reinforcements(5490,6150),...reinforcements(6680,6810),
      ...reinforcements(7270,7430)
    ]
  }
}
