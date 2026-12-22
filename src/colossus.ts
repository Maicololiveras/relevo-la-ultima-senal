import type { Game } from './game.ts'
import type { Enemy } from './levels.ts'

// Half masks, from the centre seam out. Each row is two world pixels high.
// 1 outline, 2 recess, 3 enamel, 4 bevel, 5 signal, 6 bone, 7 socket.
const masks:[string,string,string,string[]][]=[
  ['#304475','#537ec0','#9dff7e',[
    '111111111','4444444331','33555333331','33565333331','2225222221','11111111111',
    '555555551','11111111','26262621','1626261','133331','11111']],
  ['#712f32','#cd5936','#ffc353',[
    '.......11','111111.131','4444431331','3333333331','2222222221','111155551',
    '3311111331','3366666331','112121211','333333331','14444441','1111111']],
  ['#254575','#328eae','#65ffe2',[
    '111111','4444431','111111','55555531','56666531','55666531','65565531',
    '66566531','66666531','17176531','66166531','26262531','11111111','433333331','11111111']],
  ['#1d5647','#54a556','#ff8ebc',[
    '.....11','11..151','5511531','355531','2211111','17557551','661111661','16.66.61',
    '1..16..1','16....61','13666631','11333311','..1111']],
  ['#623937','#b97738','#ffe165',[
    '.....1111','1111133331','44443311131','333331..131','222221..141','555551.141',
    '111133141','43333331','2212121','662621','11111']],
  ['#292558','#585acd','#5eeaff',[
    '1111','444431','3333331','32233331','221133331','155512231','155511121',
    '611166661','16..16.61','..1..1..1','16....161','266666621','12222221','1111111']],
  ['#542d48','#995e78','#ff9639',[
    '11111111','444444431','11111111','23333331','22222221','1551551','1111111',
    '43333331','25151521','25515521','25151521','11111111','333333331','11111111']],
  ['#452670','#9065e5','#efb5ff',[
    '...11','..141','.1431','143211','3322211','22111111','155566651','75566651',
    '7556651','155551','21111','33221','1431','.131','..1']],
  ['#603847','#b98130','#dfff55',[
    '11...1','331.131','4331331','333331','2111111','15555551','51515551','5511551',
    '111111','3611631','16..161','..1..61','....61','...1']],
  ['#5b204e','#b73770','#ffdc92',[
    '...11....1','..151...151','..131..1531','1113111331','4444433331','66666666331',
    '66566666631','6171666661','6666111661','6661777161','166175571','616611161',
    '611666661','66116161','16.16.1','1.....1','16...161','26666621','1222221','111111']]
]

// World coordinates. The caller owns the name and gauges above y - 108.
export function drawColossus(c:CanvasRenderingContext2D,g:Game,e:Enemy & {maxHp?:number}):void {
  const stage=g.stage, [shade,plate,light,mask]=masks[stage-1]
  const ink='#0d0b20', bone='#ffe3bb', hot='#ff3159', white='#fff7ef'
  const colors=['',ink,shade,plate,'#a5b7da',light,bone,'#310e2c']
  const hp=e.hp/(e.maxHp??e.hp), rage=hp<=(stage===10?2/3:0.5), last=stage===10 && hp<=1/3
  const t=g.tick/(rage?7:11), wave=Math.sin(t), lift=Math.round(2*wave)
  const open=(rage?5:0)+(e.charge?4:e.attack?8:0), flash=e.charge && e.charge%8<4
  const head=(stage===10?-64:stage===5?-37:-48)+lift+(e.attack?4:0)
  c.save()
  c.translate(Math.round(e.x),Math.round(e.y))
  if(stage===10) {
    const scale=last?1.3:rage?0.94:0.64
    c.translate(0,-12); c.scale(scale,scale); c.translate(0,12)
  }
  function rect(x:number,y:number,w:number,h:number,color:string) {
    c.fillStyle=color
    c.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function gem(x:number,y:number,r:number,color:string) {
    rect(x-r,y-r+2,r*2,r*2-4,color)
    rect(x-r+2,y-r,r*2-4,r*2,color)
  }
  // Tapered, stair-stepped armour with a two-pixel outline.
  function spar(x:number,y:number,u:number,v:number,r:number,end:number,color=plate) {
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))/2))
    for(let layer=1;layer>=0;layer--) for(let i=0;i<=n;i++) {
      const f=i/n, w=Math.round(r+(end-r)*f)+layer*2
      rect(x+(u-x)*f-w,y+(v-y)*f-w,2*w,2*w,layer?ink:color)
    }
  }
  function joint(x:number,y:number,r=6) {
    gem(x,y,r+2,ink); gem(x,y,r,plate); gem(x,y,r-2,shade)
    rect(x-2,y-2,4,4,light)
  }
  function arm(x:number,y:number,u:number,v:number) {
    spar(10,head+5,x,y,5,3,shade); spar(x,y,u,v,3,5,bone)
    joint(x,y); joint(u,v,7)
  }
  function claw(x:number,y:number,size:number) {
    for(const d of [-1,1]) {
      const spread=d*(size/2+open/2)
      spar(x,y,x+size,y+spread,5,3)
      spar(x+size,y+spread,x+size+5,y+spread/3,3,1,bone)
    }
    joint(x,y)
  }
  const reach=36+open, beat=wave*5
  for(const side of [-1,1]) {
    c.save(); c.scale(side,1)
    switch(stage) {
      case 1: { // Ticket punch, semaphore mast and striped crossing gate
        spar(11,-32,23,-72,4,2); joint(23,-72)
        rect(19,-76,8,8,flash?white:light)
        arm(26,-29,reach,head); claw(reach,head,9)
        for(let i=0;i<4;i++) rect(20+i*4,-36+i*2,2,5,bone)
        break
      }
      case 2: { // Wrecking fists on twin hydraulic jacks
        const y=-27+beat*side-open
        arm(28,head-6,reach+5,y)
        gem(reach+5,y,16,ink); gem(reach+5,y,14,plate)
        for(let i=-1;i<=1;i++) {
          rect(reach+i*8+2,y-11,6,22,shade); rect(reach+i*8+2,y-10,6,5,light)
          spar(reach+i*8+5,y+11,reach+i*8+5,y+19,3,1,bone)
        }
        break
      }
      case 3: { // Surgical spider, four metered syringes
        for(const d of [-1,1]) {
          const x=reach+d*8, y=head+d*19+beat
          arm(22,y-d*12,x,y)
          rect(x-6,y-12,12,24,ink); rect(x-4,y-10,8,20,plate)
          rect(x-3,y-4-lift,6,12+lift,light); rect(x-1,y+12,2,12,bone)
          for(let i=-1;i<=1;i++) rect(x,y+i*5,4,2,shade)
        }
        break
      }
      case 4: // Carnivorous corolla, hooked roots
        for(let i=0;i<5;i++) {
          const a=i*0.68+0.19+wave*0.09, x=Math.sin(a)*reach, y=head-Math.cos(a)*reach
          spar(6,head,x,y,6,1,light); spar(8,head,x*0.73,head+(y-head)*0.73,4,1,'#b03269')
        }
        arm(27,-10,reach,-24+beat); claw(reach,-24+beat,7)
        break
      case 5: // Crawler treads, sweeping horns and exhaust stacks
        rect(20,-65,11,46,ink); rect(22,-62,7,38,plate)
        for(let i=0;i<3;i++) rect(23+i*2,-68-i*6-lift,6-i,4,shade)
        rect(7,-19,41,19,ink)
        for(let i=0;i<3;i++) joint(15+i*12,-10)
        spar(12,-24,reach,-32+beat,8,4,bone); spar(reach,-32+beat,reach+7,-52+beat,4,1,bone)
        break
      case 6: // Angler lure and bioluminescent, curling tentacles
        spar(5,head,12,-79,3,1); spar(12,-79,24,-69+beat,2,1); joint(24,-69+beat)
        for(let i=0;i<3;i++) {
          let x=10,y=head+9
          for(let j=1;j<=7;j++) {
            const u=12+j*(3+i+open/10)+7*Math.sin(t+i+j*0.7), v=head+9+j*(4-i*2)
            spar(x,y,u,v,5-j*0.5,4-j*0.4); rect(u-1,v,3,3,light); x=u; y=v
          }
        }
        break
      case 7: { // Furnace, twin swinging pile drivers
        const y=-31+side*beat*2-open
        rect(17,-69,12,41,ink); rect(19,-67,8,36,shade)
        for(let i=0;i<3;i++) spar(20+i*3,-68,20+i*3,-76-Math.sin(t+i)*6,2,1,light)
        arm(28,head,reach,y); rect(reach-4,y-19,8,34,bone)
        rect(reach-12,y+4,24,16,ink); rect(reach-10,y+6,20,9,plate); rect(reach-10,y+15,20,3,light)
        break
      }
      case 8: // Broken orbital ring and floating mirror shards
        for(let i=0;i<12;i++) {
          const a=i*Math.PI/12+side*t/9, x=Math.sin(a)*reach, y=head-Math.cos(a)*32
          spar(x,y,x+Math.sin(a)*9,y-Math.cos(a)*9,4,1,i%3?plate:light)
          if(i%4===0) joint(x,y)
        }
        break
      case 9: // Veined wings and mantis legs
        for(let i=0;i<3;i++) {
          const y=head-32+i*19+9*Math.sin(3*t+i/3)
          spar(10,head+12,reach+12-i*4,y,7,2,'#a7c47a')
          spar(11,head+12,reach+7-i*4,y+3,2,1,shade)
        }
        arm(24,-21,reach,-33+beat); spar(reach,-33+beat,26,-4,4,1,bone)
        spar(7,head-8,17,head-26+lift,2,1); joint(17,head-26+lift,5)
        break
      case 10: // Cathedral of bone: organ pipes, six arms, a crown of eyes
        for(let i=0;i<(last?5:rage?3:1);i++) {
          const x=19+i*8, y=-93+i*7+Math.sin(t+i)*4
          spar(12,-21,x,y,5,2,shade); spar(x,y+12,x,y-6,3,1,bone)
          if(last || i%2===0) joint(x,y,5)
        }
        for(let i=last?-1:0;i<=(rage?1:0);i++) {
          const x=reach+18-Math.abs(i)*7, y=-51+i*25+6*Math.sin(t+i+side)
          arm(29,-41+i*13,x,y); claw(x,y,last?15:10)
        }
        break
    }
    // Vertebral column and individually hinged ribs leave the reactor exposed.
    rect(0,head,8,-head-8,ink)
    for(let i=0;i<(stage===10?6:3);i++) {
      const y=head+7+i*6, x=16+open/2-i
      spar(3,y,x,y-4,3,2,shade); spar(x,y-4,x+3,y+2+lift,2,1,bone)
    }
    for(const [j,row] of mask.entries()) for(let i=0;i<row.length;i++) {
      const color=colors[Number(row[i])]
      if(color) rect(i*2,head+2*j-mask.length,2,2,color)
    }
    c.restore()
  }
  // Bolt the exposed heart into the spine, inside the projectile target.
  gem(0,-12,13,ink); gem(0,-12,11,plate); gem(0,-12,9,ink)
  for(const side of [-1,1]) {
    for(let i=0;i<3;i++) {
      const x=side*(11-i*2)
      rect(x-2,-21+i*7,4,5,shade); rect(x-2,-21+i*7,4,2,bone)
    }
  }
  gem(0,-12,7,hot); gem(0,-12,4,flash?white:'#ff9763')
  rect(-1,-16,2,8,white); rect(-3,-13,6,2,white)
  if(e.charge) {
    const x=e.ax*21
    rect(x-5,-22,10,20,ink); rect(x-2,-20,4,9,flash?white:'#ffbd42'); rect(x-2,-9,4,4,white)
  }
  c.restore()
}
