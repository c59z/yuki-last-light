export const ice = '#8bffe2',
  amber = '#ffbc72',
  white = '#edf7ff'
export function brush(c: CanvasRenderingContext2D) {
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function label(
    s: string,
    x: number,
    y: number,
    size: number,
    color = white,
    align: CanvasTextAlign = 'left',
  ) {
    c.font = Math.round(size) + 'px ArkPixel, LanternExtras, monospace'
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(s, x, y)
  }
  return { box, label }
}

// Draw the scenery once on a 320 × 180 pixel grid.
export function backdrop(stage: number) {
  const surface = document.createElement('canvas')
  surface.width = 320
  surface.height = 180
  const c = surface.getContext('2d')!
  const { box, label } = brush(c)
  let seed = 927
  const rand = (n: number) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n)
  const dark = '#101623',
    wall = '#233246'
  const sky = c.createLinearGradient(0, 0, 0, 148)
  sky.addColorStop(0, '#10182e')
  sky.addColorStop(1, stage === 0 ? '#438583' : '#ad6070')
  c.fillStyle = sky
  c.fillRect(0, 0, 320, 180)
  if (stage === 3) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 60; i++) box(160 + side * (42 + rand(110)), 48 + rand(60), 12, 84, wall)
      box(155 + side * 42, 47, 12, 97, dark)
      for (let i = 0; i < 45; i++) box(160 + side * i, 48 - Math.sqrt(44 * 44 - i * i), 3, 9, dark)
      for (let i = 0; i < 75; i++)
        box(160 + side * (42 + rand(120)), 128 + rand(10), 2, 17, '#566951')
      box(160 + side * 56, 104, 4, 13, amber)
    }
  } else if (stage === 0) {
    for (let x = 0; x < 330; x += 74) {
      box(x, 0, 14, 145, wall)
      box(x + 12, 0, 3, 145, '#355464')
      box(x + 6, 15, 4, 130, dark)
      box(x + 16, 84, 56, 55, '#162535')
      for (let i = 18; i < 72; i += 5) box(x + i, 84, 2, 55, wall)
      box(x + 30, 40, 30, 4, '#4e9293')
      box(x + 31, 40, 27, 2, ice)
      for (let j = 0; j < 25; j++) box(x + 30 - j, 44 + j * 4, 30 + 2 * j, 4, '#70ffdf08')
    }
    for (const y of [17, 29, 126]) {
      box(0, y, 320, 9, dark)
      box(0, y + 1, 320, 2, '#375161')
      for (let i = 5; i < 320; i += 43) box(i, y - 1, 4, 11, wall)
    }
  } else {
    box(196, 25, 26, 26, '#f5b38b')
    box(193, 29, 32, 18, '#f5b38b')
    for (let layer = 0; layer < 2; layer++) {
      for (let x = 0; x < 320; x += 22) {
        const y = rand(66) + 24 + layer * 28
        box(x + 4, y - 9, 1, 13, dark)
        box(x, y, 21, 145 - y, layer ? dark : '#333350')
        for (let i = 3; i < 20; i += 5)
          for (let j = y + 3; j < 140; j += 7)
            box(x + i, j, 2, 3, rand(5) ? '#ffffff0e' : '#fc977791')
      }
    }
    for (let i = 0; i < 320; i++) box(i, 26 + 17 * Math.sin(i / 63), 1, 1, dark)
    for (const x of [15, 90, 268]) {
      box(x, 0, 38, 145, dark)
      box(x + 1, 0, 31, 145, wall)
      for (let j = 18; j < 138; j += 22) {
        box(x + 3, j, 26, 13, dark)
        box(x + 4, j + 1, 13, 10, '#426174')
        box(x, j + 13, 34, 2, '#151c30')
      }
      box(x + 31, 34, 8, 38, '#b44e66')
      box(x + 33, 35, 3, 34, '#ff9975')
    }
    if (stage === 2) {
      box(104, 44, 216, 99, dark)
      box(107, 47, 213, 16, '#337875')
      box(107, 64, 213, 3, amber)
      label('24 H   /   夜  间  便  利  店', 118, 55, 9, white)
      for (let x = 110; x < 320; x += 34) {
        box(x, 71, 31, 65, '#456775')
        box(x, 72, 31, 2, '#97dace')
        for (let y = 96; y < 133; y += 12) {
          for (let i = 1; i < 29; i += 4) box(x + i, y + rand(4), 3, 8, rand(2) ? wall : '#99655f')
          box(x, y + 8, 31, 3, dark)
        }
      }
    }
  }
  box(0, 143, 320, 37, '#131e30')
  for (let i = 0; i < 420; i++)
    box(rand(320), 143 + rand(37), rand(16), 1, rand(3) ? '#41627a55' : '#e4917955')
  box(0, 0, 320, 180, '#070f2044')
  return surface
}

export function sprite(
  c: CanvasRenderingContext2D,
  rows: string[],
  colors: string[],
  x: number,
  y: number,
  p: number,
) {
  const { box } = brush(c)
  rows.forEach((row, j) =>
    [...row].forEach((v, i) => {
      if (v !== '.') box(x + i * p, y + j * p, p, p, colors[Number(v)])
    }),
  )
}
export const standin = [
  '.....111111.....',
  '...1122222211...',
  '..122222222221..',
  '.12211222222221.',
  '.12100122212221.',
  '.11000012101211.',
  '.11000001000011.',
  '.11000000330311.',
  '.11000000000011.',
  '.11100000000111.',
  '.11113333333111.',
  '.11003333330011.',
  '.10000133100001.',
  '110000011000001.',
  '110010011001001.',
  '100010011001001.',
  '100010033001001.',
  '100011111111001.',
  '100100011000101.',
  '.11000011000011.',
  '..100001100001..',
  '.10000011000001.',
  '1100000110000011',
]
export const drone = [
  '1.............1',
  '11...11111...11',
  '.1122222222211.',
  '..12000000021..',
  '111003333300111',
  '.1100033300011.',
  '..11200000211..',
  '...1.12221.1...',
  '..1....3....1..',
]
