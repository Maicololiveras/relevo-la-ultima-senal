import { stories, chapters } from './stories.ts'
import { stageNames } from './levels.ts'
import { available } from './routes.ts'

import { bases, routes } from './world.ts'
const number = (n:number) => String(n).padStart(2,'0')

function chart(unlocked:number) {
  const coast = `M-12 372L53 304 130 321 183 282 223 294 270 250 318 265 284 321
    357 333 389 385 458 352 479 309 552 286 566 320 637 348 613 393 645 437
    594 459 606 514 535 502 496 537 488 602 360 620 292 569 227 584 207 529
    168 546 108 492 46 501 -12 473Z M650 361L700 286 760 323 746 370 817 407
    829 551 753 575 674 512 696 473 658 428Z M820 -10L803 220 757 261 697 219
    675 161 609 211 556 193 519 232 468 217 427 278 370 238 357 182 298 197
    269 230 237 202 190 224 151 175 76 228 14 199 -10 121 27 29 98 46 179 -10Z
    M24 248l33-15 34 19-41 25Z M604 258l28-36 31 27-28 41Z M113 571l27-28 41 35-39 12Z`
  const ridges = [[122,87],[168,102],[334,109],[375,89],[418,112],[448,95],[498,153],
    [107,399],[145,378],[286,383],[327,417],[345,503],[516,455],[561,463],[746,389]]
  const woods = [[138,458],[184,445],[251,491],[422,414],[473,408],[483,385],[542,364],[604,386],[573,451]]
  return `<svg viewBox="0 0 800 600" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="terrain" x2=".3" y2="1">
        <stop stop-color="#703450"/><stop offset=".35" stop-color="#353958"/>
        <stop offset=".7" stop-color="#20544d"/><stop offset="1" stop-color="#133344"/>
      </linearGradient>
      <pattern id="survey" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="#95e5ff" opacity=".17"/>
      </pattern>
      <path id="shore" d="${coast}" stroke-linejoin="round"/>
      <g id="ridge"><path fill="#122336" d="M-35 18L0-33 35 18Z"/>
        <path fill="#8096a8" d="M-35 18L0-33 -5-3Z"/>
        <path fill="#bfdbdf" d="M-15-11L0-33 14-12 2-18 -4-12 -6-17Z"/></g>
      <path id="trees" fill="#092e31" stroke="#509b76" d="M-17 4L-7-15 3 4ZM-3 9L9-18 19 9Z"/>
    </defs>
    <use href="#shore" stroke="#15546b" stroke-width="38" opacity=".35"/>
    <use href="#shore" stroke="#28717b" stroke-width="16" opacity=".45"/>
    <use href="#shore" fill="url(#terrain)" stroke="#6aa5a4" stroke-width="2"/>
    <path d="M225 277L213 365 237 386 208 442 225 477 210 536M479 596L421 505 452 470 432 434 467 369 451 350"
      fill="none" stroke="#0c364d" stroke-width="10"/>
    <g opacity=".72">${ridges.map(([x,y])=>`<use href="#ridge" x="${x}" y="${y}"/>`).join('')}
      ${woods.map(([x,y])=>`<use href="#trees" x="${x}" y="${y}"/>`).join('')}</g>
    <path fill="#0e2438" stroke="#63848a" d="M176 405v-41h12v16h8v-29h15v54ZM250 408v-65h9v27h11v-12h8v50Z
      M561 166v-28l22 10v-10l22 10v-42h10v60Z"/>
    <g transform="translate(80 152)" stroke="#ff8596" fill="none">
      <circle r="57" stroke-dasharray="70 12"/><circle r="49" opacity=".5"/>
      <path d="M0-47L13-12 49 0 13 12 0 47 -13 12 -49 0 -13-12Z" fill="#af415d"/>
    </g>
    <rect width="800" height="600" fill="url(#survey)"/>
    <g fill="none" stroke-linecap="round">
    ${routes.map(([hub,a,b],i)=>`
      <path d="M${a}L${hub} ${b}" stroke="${i<unlocked?'#99dfcf':'#9bb3ca'}" stroke-width="3" stroke-dasharray="5 7"/>
      ${i?`<path d="M${bases[i-1]}L${hub}" stroke="#071822" stroke-width="10"/>
      <path d="M${bases[i-1]}L${hub}" stroke="${i<unlocked?'#82ffbf':'#8393a9'}" stroke-width="4"/>`:''}`).join('')}
    </g>
  </svg>`
}

export function openMap(unlocked:number, done:number[], mode:string, launch:(stage:number,id:number)=>void, interiors:number[]=[], finished:number[]=[]):void {
  const dialog = document.createElement('dialog')
  dialog.className = 'atlas'
  dialog.setAttribute('aria-labelledby','atlas-title')
  dialog.innerHTML = `<div class="atlas-bar"><h2 id="atlas-title">Mapa de misiones</h2>
    <span></span><button>Cerrar ×</button></div>
    <div class="atlas-grid"><div>
      <div class="atlas-chart" role="group" aria-label="Sectores y misiones secundarias">${chart(unlocked)}</div>
      <div class="atlas-key"><span>● Actual</span><span>✓ Superada</span><span>▧ Bloqueada</span>
        <span>◆ A · Accesible</span><span>◆ I · Intensa</span>
        <span>↔ Sector · ↕ Misión</span></div>
    </div><section aria-live="polite" aria-atomic="true">
      <img alt=""><small></small><h3></h3><strong></strong><p></p><p></p><button></button>
    </section></div>`
  dialog.querySelector('.atlas-bar span')!.textContent = `${mode} · ${done.length}/20 secundarias`
  dialog.querySelector('button')!.onclick = () => dialog.close()
  dialog.onclose = () => dialog.remove()
  const map = dialog.querySelector<HTMLElement>('.atlas-chart')!
  const detail = dialog.querySelector('section')!
  const action = detail.querySelector('button')!
  const paragraphs = detail.querySelectorAll('p')
  const buttons:HTMLButtonElement[] = []
  let selected:HTMLButtonElement
  routes.forEach((points,i) => points.forEach(([x,y],branch) => {
    const stage = i+1
    const id = branch ? 2*i+branch : 0
    const locked = id ? !available(id,unlocked) : stage > unlocked
    const cleared = id ? done.includes(id) : stage < unlocked || finished.includes(stage)
    const current = !id && stage === unlocked
    const state = locked ? 'Bloqueada' : cleared ? 'Superada' : current ? 'Actual' : 'Disponible'
    const kind = branch ? `Misión ${number(id)} · ${branch===1?'Accesible':'Intensa'}` : 'Principal'
    const story = stories[id-1]
    const title = id ? story.title : stageNames[i]
    const node = document.createElement('button')
    node.className = `${branch?'branch':'base'} ${locked?'locked':cleared?'cleared':current?'current':'available'}`
    node.style.left = `${x/8}%`
    node.style.top = `${y/6}%`
    node.title = `Sector ${number(stage)} · ${kind} · ${title} · ${state}`
    node.setAttribute('aria-label',node.title)
    node.setAttribute('aria-pressed','false')
    node.innerHTML = `<span>${branch ? branch===1?'A':'I' : number(stage)}</span>`
    node.tabIndex = -1
    node.onclick = () => {
      if (selected) {
        selected.setAttribute('aria-pressed','false')
        selected.tabIndex = -1
      }
      selected = node
      node.tabIndex = 0
      node.setAttribute('aria-pressed','true')
      detail.querySelector('img')!.src = `artifacts/bosses/${stage}.svg`
      detail.querySelector('small')!.textContent = `Sector ${number(stage)} · ${kind}`
      detail.querySelector('h3')!.textContent = title
      detail.querySelector('strong')!.textContent = locked ? `Bloqueada · Alcanza el sector ${number(stage)} en la campaña` : state
      paragraphs[0].textContent = id ? story.story : chapters[i]
      const count = [stage*2-1,stage*2].filter(n=>interiors.includes(n)).length
      paragraphs[1].textContent = id ? `Objetivo: ${story.objective}` :
        locked ? '' : `Subniveles ${count}/2 · Entrá al sector y abrí Pausa.`
      action.disabled = locked
      action.textContent = action.disabled ? state : id ? cleared ? 'Repetir misión' : 'Iniciar misión' : current ? 'Iniciar sector' : 'Repetir sector'
      action.onclick = action.disabled ? null : () => {
        dialog.close()
        launch(stage,id)
      }
    }
    map.append(node)
    buttons.push(node)
    if (current) node.autofocus = true
  }))
  // Traverse the campaign with left/right; up/down cycles through the three local routes.
  map.addEventListener('keydown', event => {
    const key = event.key
    const index = buttons.indexOf(selected)
    const branch = index%3
    const next = key==='ArrowRight' ? index+3 : key==='ArrowLeft' ? index-3 :
      key==='ArrowUp' ? index-branch+[1,2,0][branch] : key==='ArrowDown' ? index-branch+[2,0,1][branch] : null
    if (next===null) return
    event.preventDefault()
    buttons[next]?.click()
    buttons[next]?.focus()
  })
  buttons[(unlocked-1)*3].click()
  document.body.append(dialog)
  dialog.showModal()
}
