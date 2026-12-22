export const chapters: string[] = [
  'En el andén, de chicos, dábamos tres golpes para decir «acá estoy». Hoy los oí en la radio. Todavía no le puse las pilas.',
  'Los semáforos repiten la llamada. Desde arriba se lee una flecha de luces verdes. Apunta a la torre de Omega.',
  'En Omega le enseñaron a una semilla a pedir auxilio. Aprendió tan bien que los guardias le abrieron la cámara.',
  'Seguimos las raíces hasta la vía. Al pasar el tren, toda la selva grita con las voces de los que subieron ayer.',
  'El convoy va derecho al mar. Por el cable del último vagón viaja mi voz. Alguien allá abajo la está afinando.',
  'Bajo la cúpula laten cien corazones de metal. A cada golpe mío, uno más se despierta. Dejo la radio en el fondo.',
  'La fábrica les da cuerpo a los corazones. «Abran el cielo», ordena mi voz por los parlantes. Me tapo la boca.',
  'La flota sale de una herida en la Luna. Desde la nave insignia me piden permiso para aterrizar en el andén.',
  'En la colmena, una boca pide ayuda un segundo antes que yo. Otra ya está contando cómo volvimos a casa.',
  'Otra vez el andén. Soy yo quien da los tres golpes que arrancan todo. Alzo el puño. ¿Y si esta vez espero una respuesta?'
]

const rescue = 'Rescatá a los dos civiles y salí.'
const hunt = 'Eliminá a los dos subjefes de élite y salí.'

export const stories: {title:string, story:string, objective:string, ending:string}[] = [
  // Andén infectado
  {
    title: 'El turno de las seis',
    story: 'Vera y su papá venden café en el andén. El último tren se fue sin ellos. Todavía silba la cafetera.',
    objective: rescue,
    ending: 'Vera me sirve un café. Le tiembla tanto el pulso que chocan las tazas. Por fin se ríe.'
  },
  {
    title: 'Boletos de ida',
    story: 'Dos revisores de hueso y acero marcan boletos en la entrada del nido. Hay una fila de gente dormida.',
    objective: hunt,
    ending: 'Se paran las pinzas. Los sonámbulos despiertan con un boleto a la torre de Omega en la mano.'
  },
  // Ciudad en ruinas
  {
    title: 'La onda verde',
    story: 'Dos hermanas dirigen el tránsito desde una garita. Cada vez que intentan salir, los autos vacíos aceleran.',
    objective: rescue,
    ending: 'Las hermanas vuelven al trabajo con silbatos. En diez minutos pasa la primera ambulancia.'
  },
  {
    title: 'Serenata de sirenas',
    story: 'Dos cíborgs imitan la sirena de los bomberos. Cuando se abren las puertas del cuartel, meten la horda.',
    objective: hunt,
    ending: 'Se apaga el dúo. Por encima del fuego se oye al capitán pasar lista. Le contestan todos.'
  },
  // Laboratorio Omega
  {
    title: 'La voz prestada',
    story: 'Inés grabó el primer «auxilio» para Omega. Ahora ella y el sonidista golpean el vidrio. Nadie les cree.',
    objective: rescue,
    ending: 'Inés escucha la cinta original. «Ese respiro al final no es mío». Algo respiraba con ella en la cabina.'
  },
  {
    title: 'Poda de emergencia',
    story: 'Dos jardineros con sierras por brazos cortan esquejes de la semilla madre. Ya llenaron un camión.',
    objective: hunt,
    ending: 'Las sierras se frenan. El chofer mira por primera vez la carga y vuelca el camión en el incinerador.'
  },
  // Selva contaminada
  {
    title: 'El río al revés',
    story: 'Las raíces tiran de una lancha río arriba. A bordo, dos pescadores reman con las manos desde que perdieron los remos.',
    objective: rescue,
    ending: 'A salvo en la orilla, dibujan en el barro un atajo al tren. De chicos lo usaban para viajar sin pagar.'
  },
  {
    title: 'Pájaros de chapa',
    story: 'Dos bestias con alas de chapa silban como el tren. Los viajeros siguen el sonido hasta una flor llena de dientes.',
    objective: hunt,
    ending: 'Se callan los falsos trenes. Un loro ensaya el silbido y se gana un insulto de toda la estación.'
  },
  // Convoy blindado
  {
    title: 'Mesa para dos',
    story: 'El vagón comedor quedó entre dos cargamentos de semillas. La cocinera y el mozo se defienden a sartenazos.',
    objective: rescue,
    ending: 'El mozo trae la cuenta en una servilleta. Al dorso anotó el número del vagón donde esconden el transmisor.'
  },
  {
    title: 'Cambio de agujas',
    story: 'Dos maquinistas soldados a la locomotora empujan un tren de pasajeros hacia el muelle roto.',
    objective: hunt,
    ending: 'Cede la presión. El tren de pasajeros toma el desvío con medio metro de vía por delante.'
  },
  // Base submarina
  {
    title: 'Aire compartido',
    story: 'Dos buzos se turnan para respirar de una sola botella. El sonar acaba de perder la cuenta de las burbujas.',
    objective: rescue,
    ending: 'Ya en cubierta, los dos aspiran hondo. Uno saca del traje mi radio empapada. Sigue hablando.'
  },
  {
    title: 'El vals de las minas',
    story: 'Dos almirantes de cobre mueven las minas al compás del sonar. El submarino de evacuación está en medio del baile.',
    objective: hunt,
    ending: 'Las minas quedan quietas. El submarino pasa de costado, tan cerca que les raspa la pintura.'
  },
  // Fábrica de cíborgs
  {
    title: 'Fuera de serie',
    story: 'La cinta se llevó a dos operarias. El escáner les encontró corazón y las mandó directo a montaje.',
    objective: rescue,
    ending: 'Se arrancan las etiquetas de la frente. Una dice «Vera». La otra lleva el nombre de su papá.'
  },
  {
    title: 'Hora de fichar',
    story: 'Dos capataces de seis brazos fichan por los obreros muertos. Mientras dure el turno, la fábrica seguirá armando tropas.',
    objective: hunt,
    ending: 'El reloj marca la salida. Mil corazones recién montados se van a casa en vez de marchar al frente.'
  },
  // Invasión orbital
  {
    title: 'Un hilo de plata',
    story: 'Dos técnicos cuelgan de la antena orbital. Solo los sostiene el cable que la flota está enrollando.',
    objective: rescue,
    ending: 'Desde la esclusa apuntan la antena a la Tierra. Entra una voz entre la estática: «Se enfría el café».'
  },
  {
    title: 'Eclipse a pedido',
    story: 'Dos pilotos mantienen sus naves sobre los paneles solares del hospital. Quedan cuatro minutos de batería.',
    objective: hunt,
    ending: 'El sol toca los paneles. En neonatología vuelven a zumbar las incubadoras, una por una.'
  },
  // Colmena alienígena
  {
    title: 'La letra equivocada',
    story: 'Dos músicos quedaron entre mil copias. Para que los encontremos, cantan mal a propósito el himno de la ciudad.',
    objective: rescue,
    ending: 'Los músicos inventan otra estrofa camino a casa. La colmena se queda repitiendo la primera.'
  },
  {
    title: 'Ensayo general',
    story: 'Dos directores ensayan con el coro de la colmena. Al tercer golpe, todas las bocas van a dar la orden de fuego.',
    objective: hunt,
    ending: 'Caen las batutas. Una boca diminuta, libre de cantar lo que quiera, pide un café con leche.'
  },
  // La última señal
  {
    title: 'La última ronda',
    story: 'En cada vuelta del andén encuentro a Vera y a su papá detrás del mostrador. Esta vez me dejaron una taza vacía.',
    objective: rescue,
    ending: 'Vera golpea mi taza con la suya. Su papá hace lo mismo. Cuando llega mi turno, les sirvo café.'
  },
  {
    title: 'El cuarto golpe',
    story: 'Dos copias mías custodian el relé. Una llama. La otra corta la línea justo antes de que alguien pueda contestar.',
    objective: hunt,
    ending: 'La línea queda abierta. Tras los tres golpes llega un cuarto, tímido, desde la ciudad. «Acá estamos».'
  }
]
