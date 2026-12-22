type Canvas = CanvasRenderingContext2D

// The first swatch restores the piece's own finish.
export const colors: string[] = ['#e9f5ff', '#27d8ff', '#ff5275', '#ffbc38', '#72f599', '#bd87ff']

// Two pixels per cell in the catalog. # outline, b shadow, m metal,
// t tinted panels, h edges, * moving light, + upgrade sockets.
const pieces: Record<string, [string, string[]]> = {
  weapon0: ['#52f5ee', [ // Pulso
    '       #####',
    '      #mhhm#    ###',
    '  ######bb#######t#',
    ' #mhttttttttmhhhm*#',
    ' #bbm++++b***bbbm*#',
    '  ###mb##tt######t#',
    '   #tm#  ##     ###',
    '  #bm#',
    '  ###',
  ]],
  weapon1: ['#ff9d49', [ // Abanico
    '                 ####',
    '       ##########thm#',
    ' ######hhmmmmmmmtt**#',
    '#httmmt++++b*****bbb#',
    '#tbb##bbmmm#tttttt**#',
    '#### #m####bmbb##ttm#',
    '    #mb#   ####  ####',
    '    ###',
  ]],
  weapon2: ['#d472ff', [ // Láser
    '     ########',
    '     #thhmm*#',
    '      ##bb##       ###',
    ' ##########mmmmmmmm#t#',
    '#httmt++++***********#',
    '#bb##bbmtt#bbbbbbbb#t#',
    '### #mb####        ###',
    '   #mb#',
    '   ###',
  ]],
  weapon3: ['#ff692d', [ // Llama
    '   ####     ####',
    '  #httt#   #m##m#',
    '  #t**t#####b##b#  ##',
    '  #t**t#m++++mmm###t#',
    '  #t**t#tttttbbbmmm**#',
    '  #bttb##bm##ttt###t#',
    '   #### #m# #bb#   ##',
    '     #b#mb#  ##',
    '      ####',
  ]],
  weapon4: ['#ff415e', [ // Cohete
    ' ###     ####    ###',
    ' #t######m**#####mt#',
    ' #thhmttttttttttmmt##',
    ' #tbmm++++b***ttmmt**#',
    ' #tbmbbbbbbbbbbbmbt##',
    ' #t###mm#####bm##mt#',
    ' ### #mb#   #b#  ###',
    '    #mb#    ###',
    '    ###',
  ]],
  weapon5: ['#43ffa9', [ // Pulso gemelo
    '         ###########',
    '   ######thhhmmmmmt#',
    '  #httttm**********#',
    '  #mb++++tb#########',
    '  #bbmmttth#########',
    '   ##bb#m**********#',
    '   #tm# #tbbbmmmmmt#',
    '  #bm#   ###########',
    '  ###',
  ]],
  weapon6: ['#aa83ff', [ // Láser pesado
    '     ######',
    '    #mthh*#  ###  ###',
    ' ####bbmm####mt###mt##',
    '#hhmtttttttmhttmmhttm#',
    '#tmb++++b************#',
    '#bb##mmbtttmbttmmbttm#',
    '### #mb#bb###bt###bt##',
    '   #mb##tm#  ###  ###',
    '   ### ####',
  ]],
  clothing0: ['#f6c754', [
    '   ###  ###',
    '  #htt##tth#',
    ' #tttb**bttt#',
    '#ttmttbbttmtt#',
    '#bb#tttttt#bb#',
    ' ## #t**t# ##',
    '    #tttt#',
    '    #++++#',
    '    #bbbb#',
    '    ######',
  ]],
  clothing1: ['#168dd9', [
    '    ######',
    '   #hhtttt#',
    '  #ttb##btt#',
    ' #htt****tth#',
    '#tt#ttbbtt#tt#',
    '#tt#b****b#tt#',
    '#mm#ttbbtt#mm#',
    '#tt#b++++b#tt#',
    ' ## #tttt# ##',
    '   #ttbbtt#',
    '   #bb##bb#',
    '    ##  ##',
  ]],
  clothing2: ['#ff4996', [
    '  ###    ###',
    '  #ht####th#',
    ' #htt****tth#',
    '#tttbttttbttt#',
    '#mb#t*tt*t#bm#',
    ' ## #t**t# ##',
    '    #++++#',
    '   #ttbbtt#',
    '  #htb##bth#',
    ' #ttb#  #btt#',
    ' #tb#    #bt#',
    ' ##        ##',
  ]],
  armor0: ['#91adbf', [
    '  ###    ###',
    '  #ht#  #th#',
    '  #tt####tt#',
    '  #bmttttmb#',
    '  #mt****tm#',
    '  #btmmmmtb#',
    '   #b++++b#',
    '   #mttttm#',
    '    #bbbb#',
    '     ####',
  ]],
  armor1: ['#49dec6', [
    '  ####  ####',
    ' #hhtt##tthh#',
    '#tttmhmmhmttt#',
    '#bbb#t**t#bbb#',
    ' ###t****t###',
    '   #mt**tm#',
    '   #bmttmb#',
    '   #t++++t#',
    '    #mttm#',
    '     #bb#',
    '      ##',
  ]],
  armor2: ['#ed7947', [
    ' ######  ######',
    '#hhtttm##mttthh#',
    '#tttt#hhhh#tttt#',
    '#m**#tttttt#**m#',
    '#bbb#mm**mm#bbb#',
    ' ###bt****tb###',
    '   #mt****tm#',
    '   #bbm**mbb#',
    '   #ttb++btt#',
    '    #mt++tm#',
    '    #bbbbbb#',
    '     ######',
  ]],
}

function paint(c: Canvas, rows: string[], color: string, rank: number, tick: number, x: number, y: number, size: number) {
  const shades = ['#080a19', '#26324e', '#6485a1', color, '#efffff']
  let socket = 0
  const phase = tick >> 2
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const cell = row[i]
      if (cell === ' ') continue
      if (cell === '+') c.fillStyle = socket++ < rank ? '#ffda62' : shades[1]
      else if (cell === '*') c.fillStyle = ((i + j - phase) & 3) < 2 ? shades[4] : color
      else c.fillStyle = shades['#bmth'.indexOf(cell)]
      c.fillRect(x + i * size, y + j * size, size, size)
    }
  })
}

export function drawPiece(c: Canvas, id: string, tint: number, rank: number, tick: number): void {
  const [original, rows] = pieces[id]
  const width = Math.max(...rows.map(row => row.length))
  c.save()
  paint(c, rows, tint ? colors[tint] : original, rank, tick, -width, -rows.length, 2)
  c.restore()
}

// Compact side views leave the firing arm and helmet clear, even on landing.
const coats = [
  [' tttttt', ' tt**tt', ' bttttb', ' bbbbbb'],
  [' httttt', ' tt**tb', ' bttttb', 'ttbbbb ', 'tb     '],
  ['ttt**tt', ' bttttb', ' tbbbtb', 'tt   tb', 't      '],
]
const plates = [
  ['mtmt', 't**t', 'bttb'],
  ['hmttt', 'tt**m', ' bmmb'],
  ['hhtttm', 'ttm**t', 'mbttmb', ' bbbb '],
]

export function drawSuit(c: Canvas, clothing: number, armor: number, clothTint: number, armorTint: number, tick: number, crouch: boolean): void {
  if (!clothing && !armor && !clothTint && !armorTint) return
  const y = crouch ? -8 : -10
  c.save()
  if (clothing || clothTint) {
    const color = clothTint ? colors[clothTint] : pieces['clothing' + clothing][0]
    paint(c, coats[clothing], color, 0, tick, -6, y, 1)
  }
  if (armor || armorTint) {
    const color = armorTint ? colors[armorTint] : pieces['armor' + armor][0]
    paint(c, plates[armor], color, 0, tick, -3, y, 1)
  }
  c.restore()
}
