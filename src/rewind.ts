// The same platform, seen on both sides of the transmission.
const platform = `
  <circle cx="650" cy="178" r="112" fill="#fff5bc"/>
  <path fill="#fff2cb" opacity=".6" d="M0 115l420-9-162 10 246 3H0M960 68L620 78l340 1M960 147l-470 10 470-2"/>
  ${Array.from({length:24},(_,i)=>{
    const y = 105 + i*79%120
    return `<g transform="translate(${i*41} ${y})"><path fill="${i%2?'#704f74':'#493e62'}" d="M0 200V0h10v-8h4v-26h2v26h15V0h6v200"/>
      <path stroke="#ffcf94" stroke-width="4" stroke-dasharray="5 10" d="M7 8v120m10-120v75m10-75v120"/></g>`
  }).join('')}
  <path fill="none" stroke="#241f42" stroke-width="3" d="M0 26Q300 207 960 13M0 50Q340 214 960 28"/>
  <g class="rw-train"><path fill="#fff4d8" d="M-160 255v-56h490q49 0 87 56Z"/>
    <path stroke="#293251" stroke-width="22" stroke-dasharray="38 7" d="M-160 222H370"/>
    <path stroke="#ee695c" stroke-width="7" d="M-160 244H406"/></g>
  <path fill="#151630" d="M0 253h960v15H0M70 268h32v92H70m403-92h32v92h-32m387-92h32v92h-32M0 303h960v57H0M110 0h17v303h-17M0 14h258l-131 38V33H0"/>
  <path stroke="#ffa579" stroke-width="5" stroke-dasharray="48 10" d="M0 311h960"/>`

const maix = `
  <path fill="#101425" stroke="#687695" stroke-width="4" d="M-145 140l13-71 68-29 8-52 114 2 9 56 55 24 24 70Z"/>
  <path fill="#303852" d="M-140 115l17-42 58-20 27 22-49 8-8 32m168-57 40 18 19 40-40-19Z"/>
  <path fill="#14182d" stroke="#99adbd" stroke-width="3" d="M-77-36l10-58 34-29 57-4 45 26 12 58-15 69-34 30-68-10-34-37Z"/>
  <path fill="#36405b" d="M-64-72l9-20 29-23 54-3 29 19-45-8-28 25Z"/>
  <path fill="#020611" stroke="#566582" stroke-width="4" d="M-47-68l115-14 8 31-23 41-71-7-27-26Z"/>
  <path fill="currentColor" d="M-41-62l107-13-6 7-81 8 12 20Z M-77-45h13v36h-13M-42 84l68 9-28 7Z"/>
  <path fill="#080c18" d="M-8 1l53 5-8 31-22 4Zm-46 43 80 23 44-20-8 19-41 12-75-22Z"/>`

const battle = `
  <path fill="#340f38" d="M0 0l162 55-90 4 309 97L203 45l251 67L548 0l90 97L884 0l-93 95 169-36v301H0Z"/>
  <g class="rw-hover">
    ${[-1,1].map(side=>`<g transform="translate(527 0) scale(${side} 1)">
      <path fill="#100b26" stroke="#ba4672" stroke-width="4" d="M0 216L-150 149Q-293 83-329 0q6 116 122 159Q-377 126-425 45q19 122 244 151Q-391 196-472 309q220-106 337-51Z"/>
      <path fill="#9c396d" d="M0 259l-68-52-69-116-46-107 104 82L-61 0 0 72Z"/>
      <path fill="#180e2b" d="M0 259l-57-44-44-96-53-92 105 88L0 37Z"/>
      <path fill="#fff4c2" d="M-29 192l23 7-4 40ZM-81 109l-13-25 35 31Z"/></g>`).join('')}
    <path fill="#ff406a" d="M430 125q97-88 194 0-97 128-194 0"/>
    <circle class="rw-core" cx="527" cy="131" r="42" fill="#fff4c2"/><path fill="#210824" d="M527 90l14 42-14 38-14-38Z"/>
  </g>
  <path fill="#080b1a" d="M0 229l162 42 93-13 261 41 207-40 83 10 154-53v144H0Z"/>
  <path stroke="#ffdc8b" stroke-width="4" stroke-dasharray="36 80" class="rw-burst" d="M687 261L537 147M774 243L537 147M832 230L537 147"/>
  ${squad(668,297)}
  <g transform="translate(326 265) rotate(80) scale(1.2)" color="#ff795d">${maix}</g>`

function squad(x:number,y:number):string {
  return ['#ff835f','#adeaff','#ffe186'].map((light,i)=>`<g transform="translate(${x+i*78} ${y-i*12})">
    <path fill="#0a1022" stroke="${light}" stroke-width="2" d="M-29 0l11-44-39-27 6-8 37 18 1-20 19-6 13 14-5 15 13 20-9 11 12 27H13L0-26-14 0Z"/>
    <path stroke="${light}" stroke-width="5" d="M-12-74H6M-13-48H8"/></g>`).join('')
}

const call = `
  <g transform="translate(265 265) scale(1.85)" color="#ff6f75">${maix}</g>
  <g transform="translate(530 230) rotate(14)">
    <path fill="#111429" stroke="#ffa48e" stroke-width="4" d="M-49 150V-22h13v-96h9v96h76v172Z"/>
    <path fill="#ff6479" d="M-30 0h60v36h-60Z"/><path stroke="#596280" stroke-width="6" d="M-32 53H32M-32 70H32M-32 87H32"/>
    <path class="rw-core" fill="none" stroke="#fff1b4" stroke-width="6" d="M0-30q39-28 78 0M-29-55q68-57 136 0M-56-81q95-86 190 0"/>
  </g>
  <g class="rw-hover">${Array.from({length:21},(_,i)=>`<g transform="translate(${670+i*103%305} ${27+i*73%300}) scale(${.4+i%4*.23})">
    <path fill="#140818" d="M-39-25L0-4l32-26-8 33-28 22-28-15Z"/><path fill="#ffdf84" d="M-22-2L9 0-4 11Z"/></g>`).join('')}</g>`

const relay = `
  <g fill="none" stroke="#88fff4" transform="translate(480 180)">
    ${Array.from({length:5},(_,i)=>`<circle class="rw-orbit" r="${63+i*i*17}" stroke-width="${2+i}" stroke-dasharray="${37+i*29} 12 3 8"/>`).join('')}
    <path class="rw-burst" stroke-width="3" stroke-dasharray="49 12" d="M-480-180L480 180M-480 0H480M-480 180L480-180"/>
    <circle class="rw-core" r="48" fill="#dbffff"/>
  </g>
  <g transform="translate(225 274) scale(1.3)" color="#88fff4">${maix}</g>
  <g transform="translate(735 274) scale(-1.3 1.3)" color="#88fff4">${maix}</g>`

const scenes = [
  ['El tren de las seis', 'Sueño que la ciudad está en paz. Mis amigos me guardan un asiento. Tres golpes en la ventanilla. «Maix, despertate».', '#9958a3','#ffbb72',platform],
  ['El último escuadrón', 'Abro los ojos. Estoy en el suelo. La Voz del Vacío me dejó fuera de combate. Brasa, Tiza y Muro siguen disparando para darme tiempo.', '#180d32','#ff675c',battle],
  ['Tres golpes', 'La bestia pide auxilio con mi voz. Reconozco los tres golpes de mi llamada de socorro. El enjambre siguió la señal. Yo lo traje hasta acá.', '#220f33','#f24458',call],
  ['Relevo', 'El Relevo no puede llevarnos a todos. Solo puedo enviar mis recuerdos cinco años atrás. «Maix», dice Brasa, «acordate de dónde encontrarnos».', '#080d2f','#176983',relay],
  ['Cinco años antes', 'El tren llega a tiempo. Tengo cinco años para rescatar gente, comprar armas con las monedas de cada misión y reunir a mis amigos. Esta vez volvemos todos.', '#396ea4','#ffce85',`${platform}${squad(590,304)}<g transform="translate(307 267) scale(1.55)" color="#81ffda">${maix}</g>`]
]

export function prologue(done:()=>void,volume:number):void {
  const dialog = document.createElement('dialog')
  dialog.className = 'rewind'
  dialog.setAttribute('aria-label','Prólogo de Relevo')
  dialog.innerHTML = `<section aria-live="polite" aria-atomic="true"></section>
    <footer><button>Omitir</button><button autofocus></button></footer>`
  const frame = dialog.querySelector('section')!
  const [skip,next] = dialog.querySelectorAll('button')
  let index = 0
  function show() {
    frame.querySelector('video')?.pause()
    const [title,story,sky,horizon,art] = scenes[index]
    frame.innerHTML = `<svg viewBox="0 0 960 360" aria-hidden="true" style="background:linear-gradient(${sky},${horizon})">${art}</svg>
      <small>MAIX · 0${index+1} / 0${scenes.length}</small><h2>${title}</h2><p>${story}</p>`
    if(index===1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const still=frame.querySelector('svg')!
      const clip=document.createElement('video')
      clip.src='artifacts/trailer/visor.mp4'
      clip.playsInline=true
      clip.volume=volume
      clip.muted=volume===0
      clip.controls=true
      clip.setAttribute('aria-label','Maix abre los ojos, mira sus manos y descubre al coloso')
      still.replaceWith(clip)
      clip.onerror=()=>clip.replaceWith(still)
      void clip.play().catch(()=>{ clip.controls=true })
    }
    next.textContent = index === scenes.length-1 ? 'Empezar' : 'Continuar →'
  }
  next.onclick = () => ++index === scenes.length ? dialog.close() : show()
  skip.onclick = () => dialog.close()
  dialog.onkeydown = event => {
    event.stopPropagation()
    if (event.key === 'Enter') {
      event.preventDefault()
      if (!event.repeat) (event.target === skip ? skip : next).click()
    }
  }
  dialog.onclose = () => {
    frame.querySelector('video')?.pause()
    dialog.remove()
    done()
  }
  show()
  document.body.append(dialog)
  dialog.showModal()
}

export function epilogue(ending:string):string {
  switch (ending) {
    case 'Cuarentena': return 'Sellé el andén. Del otro lado, alguien da tres golpes. Me siento junto a la puerta y le contesto. Voy a quedarme hasta que amanezca.'
    case 'Rescate': return 'El tren sale con todos a bordo. El enjambre todavía nos sigue, pero esta vez, cuando subo al último vagón, mis amigos me guardaron un asiento.'
    case 'Señal restaurada': return 'El nido calla. Doy tres golpes. Desde cada barrio me responden cientos de manos. Apago el Relevo. Por primera vez quiero saber qué pasa mañana.'
    default: return ''
  }
}
