// Each transmission picks up the sound heard at the end of the previous one.
const transmissions = [
  {
    title: 'Ciudad en ruinas', light: '#ffbb65', sky: '#963f51',
    first: 'Tres golpes en la radio. Los semáforos contestan.',
    second: 'Una sola torre sigue en pie. En la antena se lee «Omega».',
    art: `<circle cx="673" cy="224" r="155" opacity=".85"/>
      <path fill="#361d37" d="M0 368V172h187v64h74v-96h99v92h55v-58l88 27v104h73v-53h142v39h53V172h43v-42l90-43v171h56v282H0Z"/>
      <path fill="#100f23" d="M0 540V290h226v-54h95v117h172V244l49 35v57h57V182h39v-41h62v41h28v174h96V226l71-53v98h65v269Z"/>
      <path stroke="#100f23" stroke-width="8" d="M670 145V61m-26 42h52m-60 21h68"/>
      <path stroke="currentColor" stroke-width="8" stroke-dasharray="16 9" d="M614 215h104m-104 18h59m-59 52h104m130-27h100m-100 18h50"/>
      <g class="br-pulse" fill="none" stroke="#fff2c4" stroke-width="3"><circle cx="670" cy="61" r="24"/><circle cx="670" cy="61" r="46"/></g>`
  },
  {
    title: 'Laboratorio Omega', light: '#6fffe3', sky: '#146a74',
    first: 'Omega guardaba una semilla en una cámara de vacío.',
    second: 'El vidrio se abrió desde adentro. Las raíces llegan a la selva.',
    art: `<path stroke="#092539" stroke-width="37" fill="none" d="M452 0v249l116 91M872 0v253l-90 84M675 0v94"/>
      <rect x="568" y="92" width="214" height="300" rx="52" fill="#062734" stroke="currentColor" stroke-width="6"/>
      <path d="M544 65h262v41l-25 19H569l-25-19Zm0 351v-36l25-21h212l25 21v36Z" fill="#091322"/>
      <g class="br-float"><path d="M675 155Q560 268 675 304Q790 268 675 155"/><path fill="#126258" d="M675 190q-69 82 0 98q69-16 0-98"/></g>
      <path stroke="#e2fff7" stroke-width="3" fill="none" d="M570 175l62 78-17 35 58 71m-41-106 30-16 17 8 104-67m-52 33 23 31 27 7"/>`
  },
  {
    title: 'Selva contaminada', light: '#d4ff70', sky: '#387d4c',
    first: 'Las raíces golpean tres veces bajo nuestros pies.',
    second: 'No es un latido. Es un tren que cruza la selva sin frenar.',
    art: `<path fill="#08362f" d="M366 0h138q-78 227 96 402Q438 331 366 0M896 0h64v540H706Q912 314 896 0"/>
      <path fill="none" stroke="#061e25" stroke-width="17" d="M512 0q42 130 164 188M860 0Q730 85 676 188M329 0q30 195 190 257"/>
      <g class="br-pulse"><path d="M674 333Q540 178 605 125l69 68 69-68q65 53-69 208"/>
      <path fill="#82184f" d="M674 308q-89-112 0-157q89 45 0 157"/><ellipse cx="674" cy="227" rx="15" ry="41"/></g>
      <path fill="#051c26" d="M309 461q8-177 188-256l-74 127q100-65 214 9l-135 21 167 78q46-153 195-188l-78 94 174-51v245H309Z"/>`
  },
  {
    title: 'Convoy blindado', light: '#ff9b5c', sky: '#993640',
    first: 'El convoy lleva semillas de Omega en vagones sellados.',
    second: 'La vía termina en el mar. Del último vagón sale un cable.',
    art: `<path fill="#361932" d="M0 280 300 110 494 267 723 132 960 250V540H0Z"/>
      <path stroke="#0a1022" stroke-width="32" d="M0 440 960 315M0 510 960 356"/>
      <g transform="rotate(-7 670 263)"><path fill="#0b1022" d="M0 171h467v31h38v-45h238l118 102v70H0Z"/>
      <path fill="#55354a" d="M509 170h227l43 38H509Zm0 54h109v67H509Z"/>
      <path d="M648 217h142l48 41H648ZM0 276h473v13H0Zm816 10h44v19h-44Z"/>
      <path stroke="currentColor" stroke-width="9" stroke-dasharray="18 28" d="M50 208h350M537 316h164"/>
      <path class="br-pulse" opacity=".65" d="M860 287l190-48v112l-190-46Z"/></g>
      <path class="br-rush" stroke="#ffe4b0" stroke-width="3" stroke-dasharray="112 168" d="M0 165 960 40M0 393 960 268M0 525 960 400"/>`
  },
  {
    title: 'Base submarina', light: '#60dfff', sky: '#105786',
    first: 'Seguimos el cable hasta una cúpula sin aire.',
    second: 'En el sonar, cien corazones de metal laten al mismo tiempo.',
    art: `<path opacity=".15" d="M558 0h62L473 459H216ZM713 0h134l-38 450H548Z"/>
      <g fill="none" stroke="currentColor" stroke-width="3" class="br-pulse"><circle cx="675" cy="265" r="160"/><circle cx="675" cy="265" r="200"/></g>
      <path fill="#06223d" stroke="currentColor" stroke-width="5" d="M530 291a145 145 0 0 1 290 0Z"/>
      <path fill="none" stroke="#328ca7" stroke-width="8" d="M610 291q0-275 65-143q65-132 65 143M548 227h254"/>
      <path fill="#070f23" d="M0 330h496v-65h360v65h104v210H0Z"/>
      <path stroke="currentColor" stroke-width="19" stroke-dasharray="22 18" d="M527 298h319"/>
      <g class="br-float" fill="none" stroke="currentColor" stroke-width="2"><circle cx="484" cy="207" r="9"/><circle cx="495" cy="160" r="15"/><circle cx="470" cy="121" r="6"/></g>`
  },
  {
    title: 'Fábrica de cíborgs', light: '#ff795e', sky: '#862a35',
    first: 'Cada corazón lleva una semilla. Cada semilla, una orden.',
    second: 'Leemos la orden antes del ensamblaje: «Abran el cielo».',
    art: `<path fill="none" stroke="#190f21" stroke-width="38" d="M466 0v122l107 91M884 0v122L777 213M675 0v150"/>
      <path fill="#121125" d="M430 460v-99l144-67h202l144 67v99ZM564 135l52-47h118l52 47v121l-77 81h-68l-77-81Z"/>
      <path fill="#623144" d="M582 148l44-44h98l44 44v44l-93-25-93 25Zm0 87 65 26v49l-65-66Zm186 0-65 26v49l65-66Z"/>
      <path class="br-glow" d="M585 201l80 17v24l-67-18Zm180 0-80 17v24l67-18Z"/>
      <path stroke="currentColor" stroke-width="6" stroke-dasharray="7 8" d="M645 126h61M650 288h53"/>
      <path class="br-scan" stroke="#ffded3" stroke-width="3" d="M480 205h390"/>`
  },
  {
    title: 'Invasión orbital', light: '#93ccff', sky: '#47367e',
    first: 'Se abren las compuertas. La flota ya está sobre la ciudad.',
    second: 'Todas las naves salen de una misma grieta en la Luna.',
    art: `<circle cx="702" cy="186" r="139"/><path fill="#574e97" d="M681 48a139 139 0 0 1 62 271Q858 168 681 48"/>
      <path fill="#190e38" d="M695 47l-55 121 51-11-34 109 83-141-55 9Z"/>
      <circle cx="593" cy="1040" r="710" fill="#11264e" stroke="#a5f6ff" stroke-width="8"/>
      <g class="br-float" stroke="currentColor" stroke-width="3" fill="#110f28"><path d="M491 287l177-94-50 85 114 12-165 41Z"/><path d="M401 171l96-44-21 43 47 8-87 15ZM766 296l101-56-26 51 65 8-99 20Z"/></g>`
  },
  {
    title: 'Colmena alienígena', light: '#ff95de', sky: '#782465',
    first: 'Dentro de la grieta, miles de bocas ensayan nuestras voces.',
    second: 'Una se equivoca. Pide ayuda con mi voz antes de que yo hable.',
    art: `<defs><pattern id="br-cells" width="120" height="104" patternUnits="userSpaceOnUse"><path fill="#270e35" stroke="#ad427e" stroke-width="5" d="M30 0h60l30 52-30 52H30L0 52Z"/></pattern></defs>
      <path fill="url(#br-cells)" d="M0 0h960v540H0Z"/>
      <path fill="#310e33" stroke="currentColor" stroke-width="6" d="M450 231Q665-61 900 231Q665 536 450 231Z"/>
      <path d="M477 231Q675 45 873 231Q675 417 477 231"/>
      <g class="br-pulse"><circle cx="675" cy="231" r="89" fill="#7e1757"/><ellipse cx="675" cy="231" rx="28" ry="86" fill="#0e0719"/><circle cx="705" cy="196" r="13" fill="white"/></g>`
  },
  {
    title: 'La última señal', light: '#ffe3a4', sky: '#a14338',
    first: 'Por fin entiendo los tres golpes. Es mi llamada desde el andén.',
    second: 'La colmena espera que la repita. Esta vez, rompé el ciclo.',
    art: `<path fill="#140e20" d="M0 0h522L383 227l137 313H0ZM960 0H810l116 227-129 313h163Z"/>
      <g fill="none" stroke="currentColor"><circle cx="670" cy="230" r="173" stroke-width="4"/>
      <circle class="br-spin" cx="670" cy="230" r="152" stroke-dasharray="106 53.17" stroke-width="22"/>
      <circle cx="670" cy="230" r="117" stroke-width="4" stroke-dasharray="3 9"/></g>
      <circle cx="670" cy="230" r="102" fill="#120e1e"/>
      <path class="br-glow" fill="none" stroke="currentColor" stroke-width="6" d="M0 230h580l15-45 24 93 17-48h16l17-78 19 156 17-78h15l16-45 17 45h207"/>`
  }
];

export function briefing(panel: HTMLElement, stage: number, complete: () => void): void {
  const { title, light, sky, first, second, art } = transmissions[stage - 2];
  const scene = document.createElement('div');
  scene.className = 'br-scene';
  scene.style.setProperty('--light', light);
  scene.style.setProperty('--sky', sky);
  scene.innerHTML = `
    <svg aria-hidden="true" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid meet">${art}</svg>
    <div class="br-title"><span>SECTOR ${String(stage).padStart(2, '0')} / 10</span><h2>${title}</h2></div>
    <p aria-live="polite">${first}</p>
    <button type="button">Saltar ▶</button>`;
  const caption = scene.querySelector('p')!;
  const skip = scene.querySelector('button')!;
  const finish = () => {
    clearTimeout(change);
    clearTimeout(end);
    if (scene.parentNode !== panel) return;
    const dialog = document.querySelector('dialog[open]');
    if (dialog) {
      dialog.addEventListener('close', finish, { once: true });
      return;
    }
    panel.replaceChildren();
    panel.classList.remove('cinema', 'briefing');
    complete();
  };
  const change = setTimeout(() => { caption.textContent = second; }, 3400);
  const end = setTimeout(finish, 7200);
  skip.onclick = finish;
  panel.classList.add('cinema', 'briefing');
  panel.replaceChildren(scene);
  skip.focus({ preventScroll: true });
}
