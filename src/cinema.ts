import { brush, ice, white, amber } from './art'
export const cg = import.meta.glob('./cg/*.webp', {
  eager: true,
  query: '?url&inline',
  import: 'default',
}) as Record<string, string>
export const names = [
  '排水渠',
  '泵站控制室',
  '旧城区街道',
  '末班夜市',
  '便利店入口',
  '冷柜通道',
  '教堂石阶',
  '钟楼基座',
  '石柱回廊',
  '荒草墓园',
  '祭坛后院',
]
export function curl(c: CanvasRenderingContext2D, x: number, y: number, t: number, side: number) {
  c.save()
  c.lineCap = 'round'
  c.globalAlpha = Math.min(1, 4 * (1 - t))
  const reach = Math.min(1, t * 3)
  const start = side > 0 ? 1330 : -50
  c.beginPath()
  for (let i = 0; i <= 64; i++) {
    const u = (reach * i) / 64
    const theta = u * 6 + t * 4
    c.lineTo(
      start + (x - start) * u + Math.sin(theta) * 90 * (1 - u),
      685 + (y - 685) * u + Math.sin(theta * 1.7) * 98 * (1 - u),
    )
  }
  for (const [stroke, width] of [
    ['#fe90d3', 26],
    ['#261137', 21],
    ['#89386d', 7],
  ] as const) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
  c.restore()
}
export function cinema(
  c: CanvasRenderingContext2D,
  skill: boolean,
  t: number,
  quiet: boolean,
  image: (key: string) => HTMLImageElement | undefined,
  portrait: string,
) {
  const { box, label } = brush(c)
  const u = quiet ? 0.45 : t
  const bg = image(skill ? 'skill.webp' : 'ending.webp')
  const layer = skill ? image('skill-fg.webp') : undefined
  c.save()
  c.imageSmoothingEnabled = true
  if (skill) {
    const spread = quiet ? 1 : Math.min(1, t * 7, (1 - t) * 8)
    const h = 188 * Math.sqrt(Math.max(0, spread))
    const edge = (i: number, s: number) =>
      360 + s * h + (i % 7 === 0 ? 7 : -2) * s * Math.sin(i * 17.3 + u * 5)
    c.fillStyle = '#210d46aa'
    c.fillRect(0, 0, 1280, 720)
    c.beginPath()
    for (let i = 0; i <= 80; i++) c.lineTo(i * 16, edge(i, -1))
    for (let i = 80; i >= 0; i--) c.lineTo(i * 16, edge(i, 1))
    c.closePath()
    c.shadowColor = '#b964ff'
    c.shadowBlur = 25
    c.strokeStyle = '#ecd8ff'
    c.lineWidth = 9
    c.stroke()
    c.clip()
    c.shadowBlur = 0
    const glow = c.createRadialGradient(630, 350, 28, 630, 350, 660)
    glow.addColorStop(0, '#dbb6ff')
    glow.addColorStop(0.54, '#603488')
    glow.addColorStop(1, '#160e34')
    c.fillStyle = glow
    c.fillRect(0, 130, 1280, 460)
    if (bg) {
      const w = Math.max(1280, (bg.width * 390) / bg.height) * (1 + 0.052 * u)
      const height = (w * bg.height) / bg.width
      c.drawImage(bg, (1280 - w) / 2, 360 - height * 0.5, w, height)
    } else {
      const img = image(portrait)
      if (img) {
        const w = 1550 + u * 145
        const height = (w * img.height) / img.width
        c.drawImage(img, 640 - w * 0.5, 360 - height * 0.132, w, height)
      }
    }
    if (layer) {
      const w = 1280 * (1.35 - 0.34 * Math.min(1, u * 2.1))
      const height = (w * layer.height) / layer.width
      c.drawImage(layer, (1280 - w) / 2, 360 - height * 0.5, w, height)
    }
    if (!layer)
      for (const s of [-1, 1]) curl(c, 640 + s * (350 - 75 * u), 440 + s * 42, 0.36 + 0.3 * u, s)
    c.shadowColor = '#12071f'
    c.shadowBlur = 17
    c.font = '108px ArkPixel, LanternExtras, monospace'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineWidth = 12
    c.strokeStyle = '#291640'
    c.fillStyle = '#f7efff'
    for (const s of [-1, 1]) {
      const text = s < 0 ? '裂隙' : '共鸣',
        x = 640 + s * (485 - 56 * u)
      c.strokeText(text, x, 351)
      c.fillText(text, x, 351)
    }
    c.restore()
    box(0, 576, 1280, 44, '#0b0923d9')
    label('战斗暂停    /    世界速度 20% · 9 秒   ·   单键拦截', 40, 598, 19, ice)
    label('Enter 跳过', 1220, 598, 18, white, 'right')
    box(0, 617, 1280 * t, 3, '#db9cff')
    return
  }
  box(0, 0, 1280, 720, '#11122a')
  function cover(img: HTMLImageElement, zoom: number) {
    const scale = Math.max(1280 / img.width, 720 / img.height) * zoom
    c.drawImage(
      img,
      640 - (img.width * scale) / 2,
      360 - (img.height * scale) / 2,
      img.width * scale,
      img.height * scale,
    )
  }
  if (bg) cover(bg, 1 + 0.016 * u)
  else {
    const halo = c.createRadialGradient(760, 340, 20, 760, 340, 725)
    halo.addColorStop(0, '#fbcd99')
    halo.addColorStop(1, '#11122a')
    c.fillStyle = halo
    c.fillRect(0, 0, 1280, 720)
    const img = image(portrait)
    if (img) {
      const h = 850 + u * 80
      c.drawImage(
        img,
        760 - (img.width * h) / img.height / 2,
        35 - 46 * u,
        (img.width * h) / img.height,
        h,
      )
    }
  }

  if (!quiet)
    for (let i = 0; i < 52; i++)
      box((i * 213 + u * 140) % 1280, (i * 67 - u * 234 + 720) % 720, 4, 3, '#fff3ce94')
  const shade = c.createLinearGradient(0, 420, 0, 720)
  shade.addColorStop(0, '#070d1900')
  shade.addColorStop(1, '#190e2380')
  c.fillStyle = shade
  c.fillRect(0, 420, 1280, 300)
  label('Thank you for playing!', 950, 259, 48, '#56374d', 'center')
  label('Enter  跳过', 1227, 650, 19, white, 'right')
  box(0, 714, 1280 * t, 6, amber)
  c.restore()
}
export function flatScenery(base: HTMLCanvasElement, stop: number) {
  const c = base.getContext('2d')!
  const { box, label } = brush(c)
  const stone = '#3e495e',
    black = '#151928'
  if (stop === 1) {
    box(0, 0, 320, 140, stone)
    for (let i = 0; i < 6; i++) {
      box(i * 54, 31, 52, 109, black)
      box(i * 54 + 3, 42, 46, 23, '#145960')
      for (let j = 0; j < 8; j++) box(i * 54 + 5 + j * 5, 53 + Math.sin(j) * 5, 4, 2, ice)
      for (let j = 0; j < 6; j++) box(i * 54 + 5 + j * 7, 88, 4, 4, j % 2 ? amber : ice)
    }
  }
  if (stop === 3 || stop === 4) {
    for (let i = 0; i < 24; i++) {
      box(i * 14, 34, 14, 19, i % 2 ? (stop === 3 ? '#a34c4b' : ice) : '#e8c889')
      box(i * 14, 100, 14, 46, stone)
      box(i * 14, 94, 10, 15, i % 2 ? amber : ice)
    }
    if (stop === 4) box(104, 55, 112, 92, '#274f56')
  }
  if (stop === 7) {
    box(95, 0, 130, 103, black)
    for (let i = 0; i < 17; i++) box(144 - i, 36 + i * 2, 32 + 2 * i, 2, '#cb9066')
    box(128, 71, 65, 5, amber)
  }
  if (stop === 8)
    for (let i = 0; i < 8; i++) {
      box(i * 42, 23, 16, 122, stone)
      box(i * 42 - 4, 32, 24, 8, black)
    }
  if (stop === 9)
    for (let j = 0; j < 16; j++) {
      box(j * 21, 102 - (j % 4) * 5, 14, 43, stone)
      box(j * 21 + 3, 108 - (j % 4) * 5, 8, 3, black)
    }
  if (stop === 10)
    for (let j = 0; j < 36; j++) {
      const angle = (j * Math.PI) / 18
      box(159 + 46 * Math.sin(angle), 77 + 46 * Math.cos(angle), 4, 4, amber)
      box(j * 9, 125, 2, 21, '#af8654')
    }
  if ([1, 3, 4].includes(stop)) label(names[stop], 160, 32, 9, white, 'center')
  return base
}
