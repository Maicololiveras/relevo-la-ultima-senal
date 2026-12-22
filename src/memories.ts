import type { Wardrobe } from './wardrobe.ts'
import type { Game } from './game.ts'

type Trigger = 'start' | 'nest' | 'rescued'
type Memory = {file:string, line:string}

const scenes: Record<Trigger, Partial<Record<number, Memory>>> = {
  start: {
    2: {file:'story2', line:'Antes de las sirenas, golpeábamos tres veces el vidrio del tren. Era nuestra forma de decir «llegué bien».'},
    5: {file:'story5', line:'Tres golpes. Contesté por la radio del convoy. La respuesta llegó con mi propia respiración.'},
    8: {file:'story8', line:'Desde órbita lo vi. Cada vez que pedía auxilio, el enjambre corregía el rumbo hacia la Tierra.'},
    10: {file:'story10', line:'En la otra vida dejé abierto el canal. Esta vez solté el botón. Y esperé.'},
  },
  nest: {
    1: {file:'hidden1', line:'Apoyé la mano en la compuerta. Tres golpes del otro lado. Todavía no había llamado a nadie.'},
    6: {file:'hidden6', line:'Bajo el agua no funcionaba la radio. Los tres golpes venían de un corazón que aprendió a imitarnos.'},
  },
  rescued: {
    3: {file:'hidden3', line:'El informe decía «sin supervivientes». Yo vi volver esos dos pulsos. Por eso guardé la grabación.'},
    9: {file:'hidden9', line:'Dos cápsulas salieron de la colmena. Desde la segunda, alguien golpeó tres veces el vidrio. Llegaron bien.'},
  },
}

export const memoryFiles=Object.values(scenes).flatMap(group=>
  Object.values(group).map(scene=>'artifacts/cinema/'+scene!.file+'.mp4')
)

export function memory(stage:number, event:Trigger, side:boolean) {
  return side ? undefined : scenes[event][stage]
}

export function processRescues(game:Game,previousSaved:number,wardrobe:Wardrobe) {
  if(game.saved<=previousSaved)return
  for(const item of game.items) {
    if(item.kind==='rescue' && item.active)wardrobe.earn(`${game.hero}:${game.scene}:${item.x}`)
  }
  if(game.secret || game.operation || game.interior)return
  if(!game.items.some(item=>item.kind==='rescue'&&!item.active))return memory(game.stage,'rescued',false)
}

export function recall(scene:Memory, volume:number, done:()=>void) {
  const dialog=document.createElement('dialog')
  dialog.className='rewind'
  dialog.dataset.memory=scene.file
  dialog.onkeydown=e=>{
    if(e.repeat && (e.code==='Enter'||e.code==='Space')) e.preventDefault()
  }
  dialog.setAttribute('aria-label','Recuerdo de Maix')
  const clip=document.createElement('video')
  const section=document.createElement('section')
  const heading=document.createElement('h2')
  heading.textContent=scene.file.startsWith('hidden')?'Recuerdo secreto · Maix':'Recuerdo · Maix'
  const line=document.createElement('p')
  line.textContent=scene.line
  const footer=document.createElement('footer')
  const skip=document.createElement('button')
  skip.textContent='Saltar ▶'
  footer.append(skip)
  section.append(heading,line,footer)
  dialog.append(section)
  document.body.append(dialog)
  dialog.onclose=()=>{
    clip.pause()
    dialog.remove()
    done()
  }
  skip.onclick=clip.onended=()=>dialog.close()
  dialog.showModal()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) {
    skip.textContent='Continuar ▶'
    return
  }
  clip.playsInline=true
  clip.volume=volume
  clip.muted=volume===0
  clip.src=`artifacts/cinema/${scene.file}.mp4`
  dialog.prepend(clip)
  void clip.play().catch(()=>{
    clip.controls=true
    skip.textContent='Continuar ▶'
  })
}
