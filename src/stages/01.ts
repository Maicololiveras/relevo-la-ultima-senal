import { crate, enemy, item, platform, reinforcements } from '../levels.ts'

export function map01() {
  const width=5480
  return {
    width,
    solids:[
      // Andén de acceso y puente del relé.
      platform(0,180,492),crate(160),platform(720,180,width-720),
      platform(165,130,84,'moving'),platform(290,108,70),
      platform(769,132,164,'oneway'),platform(836,82,64),platform(1040,130,180,'oneway'),

      // Vía de servicio: subir por el vagón hasta la pasarela de cables.
      platform(1510,132,128,'oneway'),crate(1690),platform(1680,96,96,'moving'),
      platform(1820,82,154,'oneway'),platform(1990,132,92,'oneway'),
      crate(2230),platform(2300,130,164,'oneway'),platform(2490,90,128,'oneway'),

      // Taller subterráneo y segundo refugio.
      platform(2810,132,112,'moving'),crate(2960),platform(2980,98,176,'oneway'),
      platform(3180,130,148,'oneway'),platform(3500,130,198,'oneway'),
      crate(3780),platform(3750,94,110,'moving'),platform(3900,82,140,'oneway'),

      // Cambio de vías, terminal y acceso elevado al Nido.
      platform(4140,130,122,'oneway'),crate(4310),platform(4300,86,164,'oneway'),
      platform(4500,124,112,'moving'),crate(4690),platform(4750,130,128,'oneway'),
      platform(width-210,130,126,'oneway')
    ],
    items:[
      item('speed',198,120),item('life',324,98),item('checkpoint',371),item('on',424),
      item('checkpoint',754),item('off',810,122),item('life',868,125),item('shield',931),
      item('rescue',1100,120),item('checkpoint',1450),item('speed',1570,122),
      item('life',1900,72),item('checkpoint',2100),item('shield',2380,120),
      item('speed',2550,80),item('checkpoint',2750),item('life',2810),
      item('shield',3070,88),item('checkpoint',3400),item('rescue',3600,120),
      item('speed',3970,72),item('checkpoint',4050),item('life',4210,120),
      item('shield',4380,76),item('checkpoint',4820),item('life',4870),item('shield',4970),
      item('secret',width-145,120),item('exit',width-60)
    ],
    enemies:[
      enemy('zombie',186),enemy('alien',337),enemy('turret',868),enemy('soldier',992),
      enemy('drone',1130,87),enemy('zombie',1300),enemy('alien',1640),enemy('soldier',1880),
      enemy('zombie',2310),enemy('drone',2450,108),enemy('alien',2610),
      enemy('soldier',3010),enemy('zombie',3210),enemy('drone',3540,92),
      enemy('alien',3730),enemy('soldier',3880),enemy('zombie',4250),
      enemy('drone',4410,110),enemy('sentinel',4590),
      {...enemy('cyborg',width-290),hp:18}
    ],
    reinforcements:[...reinforcements(865,1190),...reinforcements(1920,2260),
      ...reinforcements(3130,3700),...reinforcements(4200,4650)]
  }
}
