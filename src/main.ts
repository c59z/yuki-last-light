import extraUrl from './lantern-extras.ttf?url&inline'
import Phaser from 'phaser'
import fontUrl from './ark-pixel-12px-monospaced-zh_hans.ttf.woff2?url&inline'
import { worldDelta, skillDuration, skillCooldown, arrivalTime, dropsSupply, maxHp } from './combat'
import { backdrop, brush, standin, sprite, drone, ice, amber, white } from './art'

const portraits = import.meta.glob('./portraits/*.png', {
  eager: true,
  query: '?url&inline',
  import: 'default',
}) as Record<string, string>
type Phase = 'title' | 'fight' | 'story' | 'travel' | 'lost'
import { normal, elite as veteran, chief } from './words'
import { names, flatScenery, cg, cinema, curl } from './cinema'
const symbols = '!@#$%^&*()-=_+/.<>{}\\|'
const packs: { key: string; left: number }[] = []
const vines: { x: number; y: number; side: number; age: number }[] = []
function newStats() {
  return { kills: 0, blocks: 0, correct: 0, attempts: 0, healed: 0, elapsed: 0 }
}
let stats = newStats()
let lastTutorial = ''
let film: 'skill' | 'ending' | undefined
let recovery = ''
let weather = 0
let clock = 0,
  move = 0,
  healGlow = 0,
  effectStep = 0
const spot = () => (round ? 6 + (Math.floor((round - 1) / 2) % 5) : wave)
const bossRoom = () => wave === 5 && !round
const chapter = (index: number) => Math.min(3, Math.floor(index / 2))
function drop(enemy: Enemy) {
  if (!dropsSupply(enemy, packs.length >= 2)) return
  if (packs.length === 2) packs.shift()
  const available = [...symbols].filter((key) => !packs.some((p) => p.key === key))
  packs.push({ key: available[Math.floor(Math.random() * available.length)], left: 8 })
}
function pickup(key: string) {
  const i = packs.findIndex((p) => p.key === key)
  if (i < 0 || hp === 100) return
  packs.splice(i, 1)
  restore(15, '补给')
}
function restore(value: number, source: string) {
  const amount = Math.min(value, maxHp - hp)
  recovery = source + (amount ? ' +' + amount + ' HP' : ' · 满血')
  hp += amount
  stats.healed += amount
  healGlow = 1.3
  sound([540, 810, 1080], 0.2)
}
function drawPacks(c: CanvasRenderingContext2D) {
  const { box, label } = brush(c)
  packs.forEach((p, i) => {
    const x = 32 + i * 179
    box(x, 99, 164, 58, '#0b211ffa')
    label('+15', x + 9, 128, 19, ice)
    label(p.key, x + 72, 128, 34, white)
    label(Math.ceil(p.left) + 's', x + 119, 128, 18, ice)
    box(x, 154, (164 * p.left) / 8, 3, ice)
  })
  if (healGlow > 0) {
    box(16, 241, 207, 44, '#09202afa')
    label(recovery, 119, 264, 23, ice, 'center')
  }
}
function endFilm() {
  if (film === 'skill') {
    boost = skillDuration
    cooldown = skillCooldown
    focus = undefined
  } else phase = 'lost'
  film = undefined
  clock = 0
}
function summon() {
  film = 'skill'
  clock = 0
  sound([98, 196, 294, 392, 588, 784, 1176, 1568], 0.78)
  sound([110, 147, 165, 220], 1.2)
}
function renderSummary(c: CanvasRenderingContext2D) {
  const { box, label } = brush(c)
  box(0, 78, 1280, 642, '#050b19a8')
  box(185, 132, 910, 492, '#0a1323f7')
  box(185, 132, 6, 492, ice)
  label('本局总结', 244, 204, 39)
  label(score + ' 分', 1030, 204, 40, ice, 'right')
  const acc = stats.attempts ? Math.round((stats.correct / stats.attempts) * 100) + '%' : '—'
  const elapsed = Math.floor(stats.elapsed)
  const duration = Math.floor(elapsed / 60) + '分 ' + (elapsed % 60) + '秒'
  const rows = [
    ['击破', stats.kills],
    ['拦截', stats.blocks],
    ['输入准确率', acc],
    ['恢复 HP', stats.healed],
    ['到达位置', names[spot()]],
    ['教堂波次', round],
    ['战斗用时', duration],
    ['剩余 HP', hp],
  ]
  rows.forEach(([k, v], i) => {
    const x = 246 + (i % 2) * 420,
      y = 284 + Math.floor(i / 2) * 58
    label(String(k), x, y, 21, '#9eb5c9')
    label(String(v), x + 340, y, 24, white, 'right')
    box(x, y + 27, 344, 1, '#203951')
  })
  box(246, 519, 234, 58, ice)
  label('Enter   重新开始', 363, 548, 22, '#0a1323', 'center')
  label('[R] 回看纪念画面', 555, 548, 21, amber)
  label('[M] 返回主菜单', 1030, 548, 21, ice, 'right')
}
import { setup, type Enemy, fragmentLife } from './world'
let world: ReturnType<typeof setup>
import { prefs, save, panel, openPanel } from './settings'
import { project, orbScreen, type Orb } from './world'

const shots: Orb[] = []
let focus: Orb | undefined
let score = 0,
  round = 0,
  interval = 0,
  red = 0,
  damageText = '',
  numberError = 0
export function difficulty(wave: number) {
  const n = Math.max(0, wave - 1)
  return {
    count: Math.min(3, 2 + Math.floor(n / 2)),
    elites: Math.min(2, 1 + Math.floor(n / 6)),
    speed: Math.min(112, 72 + n * 3),
    reload: Math.max(4, 7.6 - 0.2 * n),
    gap: Math.max(1.65, 3 - 0.09 * n),
    next: Math.max(0.46, 1.24 - 0.04 * n),
    duration: Math.max(3.8, 6 - 0.12 * n),
  }
}
function finish() {
  if (phase === 'lost' || phase === 'title') return
  paused = false
  effects.length = 0
  world?.clearDebris()
  film = 'ending'
  clock = 0
  boost = 0
  transition = 0
  shots.length = 0
  focus = undefined
  target = undefined
  enemies.length = 0
  music()
}
function hurt(amount: number, reason: string) {
  hp = Math.max(0, hp - amount)
  red = 0.72
  damageText = reason + '  −' + amount + ' HP'
  sound([130, 77], 0.35)
  if (!hp) finish()
}
function fire(e: Enemy) {
  const length = prefs.min + Math.floor(Math.random() * (prefs.max - prefs.min + 1))
  const code = Array.from({ length }, () => Math.floor(Math.random() * 10)).join('')
  const rules = difficulty(round)
  const duration = stage === 3 ? rules.duration : [7, 6, 5.5][stage]
  const slot = shots.some((s) => s.slot === 0) ? 1 : 0
  shots.push({
    code,
    left: duration,
    duration,
    n: 0,
    slot,
    from: project(e, stage, retreat * recoil).position,
  })
  interval = stage === 3 ? rules.gap : 2.7
  e.fire = stage === 3 ? rules.reload - (e.elite ? 0.6 : 0) : stage === 2 ? 4.5 : 7
  sound([345], 0.18)
}
function removeOrb(orb: Orb) {
  shots.splice(shots.indexOf(orb), 1)
  if (focus === orb) focus = undefined
}
function digit(key: string) {
  stats.attempts++
  if (boost > 0) {
    const shot = shots.filter((o) => o.code[o.n] === key).sort((a, b) => a.left - b.left)[0]
    if (!shot) {
      numberError = 0.42
      return
    }
    stats.correct++
    stats.blocks++
    numberError = 0
    vines.push({ ...orbScreen(shot), side: shot.slot ? 1 : -1, age: 0 })
    effects.push({ ...orbScreen(shot), kind: 'block', age: -1 })
    score += 50
    removeOrb(shot)
    sound([166, 554, 1108], 0.31)
    return
  }
  focus ??= shots.filter((o) => o.code.startsWith(key)).sort((a, b) => a.left - b.left)[0]
  if (!focus || focus.code[focus.n] !== key) {
    numberError = 0.42
    return
  }
  numberError = 0
  stats.correct++
  focus.n++
  sound([1020], 0.09)
  if (focus.n === focus.code.length) {
    effects.push({ ...orbScreen(focus), kind: 'block', age: -1 })
    score += 50
    stats.blocks++
    removeOrb(focus)
    sound([610, 1180], 0.2)
  }
}
function updateShots(dt: number) {
  numberError = Math.max(0, numberError - dt)
  interval = Math.max(0, interval - dt)
  for (const shot of [...shots]) {
    shot.left -= dt
    if (shot.left <= 0) {
      removeOrb(shot)
      hurt(15, '来弹命中')
      if (!hp) return
    }
  }
  for (const e of enemies) e.fire -= dt
  if (shots.length >= 2 || interval > 0 || retreat > 0 || grace > 0) return
  const shooter = enemies.filter((e) => e.fire <= 0).sort((a, b) => a.fire - b.fire)[0]
  if (shooter) fire(shooter)
}
function drawShots(c: CanvasRenderingContext2D) {
  const { label, box } = brush(c)
  for (const vine of vines) curl(c, vine.x, vine.y, quiet ? 0.45 : vine.age / 0.58, vine.side)
  for (const shot of shots) {
    const p = orbScreen(shot)
    if (!world) {
      c.fillStyle = amber
      c.beginPath()
      c.arc(p.x, p.y, 9 + 15 * (1 - shot.left / shot.duration), 0, Math.PI * 2)
      c.fill()
    }
    c.strokeStyle = '#fff0c4'
    c.lineWidth = 2
    c.beginPath()
    c.arc(p.x, p.y, 17 + (1 - shot.left / shot.duration) * 19, 0, Math.PI * 2)
    c.stroke()
    const x = shot.slot === 0 ? 411 : 869
    const y = 565
    const color = shot.left < 1.6 ? '#ff857f' : amber
    c.strokeStyle = color
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(p.x, p.y)
    c.lineTo(x, y - 24)
    c.stroke()
    box(x - 119, y - 25, 238, 53, '#100f1cf7')
    box(x - 119, y + 25, (238 * shot.left) / shot.duration, 4, color)
    const start = x - 95
    if (boost) label('单键  ' + shot.code[shot.n], start, y, 27, ice)
    else
      for (let j = 0; j < shot.code.length; j++)
        label(shot.code[j], start + j * 24, y, 32, j < shot.n ? ice : white)
    if (focus === shot) box(start + shot.n * 24, y + 18, 19, 3, ice)
    label(arrivalTime(shot.left, boost).toFixed(1) + 's', x + 99, y, 20, color, 'right')
  }
}
function options() {
  pause()
  openPanel()
}

let recoil = 300
let retreat = 0,
  transition = 0,
  seconds = 0,
  quiet = prefs.quiet
const effects: { x: number; y: number; age: number; kind: string }[] = []
function sound(notes: number[], length: number) {
  if (!audio || paused || muted) return
  for (const [index, hz] of notes.entries()) {
    const osc = audio.createOscillator(),
      gain = audio.createGain()
    const start = audio.currentTime + 0.05 * index
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(hz, start)
    osc.frequency.exponentialRampToValueAtTime(hz * 0.62, start + length)
    gain.gain.setValueAtTime(quiet ? 0.015 : 0.083, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    osc.connect(gain).connect(audio.destination)
    osc.start(start)
    osc.stop(start + length)
  }
}
function aim(e: Enemy) {
  if (world) return world.screen(e, stage, retreat * recoil)
  return {
    x: 640 + e.lane * 278,
    y: 360 + (1080 - e.x) * 0.092 + retreat * 28,
    size: stage === 2 ? 80 : 40,
  }
}
function strike(e: Enemy) {
  e.hit = 0.13
  const kind = e.n < e.word.length ? 'hit' : !e.boss ? 'kill' : seals === 1 ? 'final' : 'break'
  const { x, y } = aim(e)
  effects.push({ x, y, kind, age: -1 })
  if (kind === 'hit') sound([820 + e.n * 36], 0.09)
  if (kind === 'break') sound([260, 510, 980], 0.27)
  if (kind === 'kill' || kind === 'final') {
    world?.shatter(e, stage)
    sound(kind === 'final' ? [175, 262, 349, 523, 698, 1046] : [470, 290, 145], 0.32)
  }
}
function paint(c: CanvasRenderingContext2D) {
  const { box, label } = brush(c)
  for (const { x, y, age, kind } of effects) {
    if (age < 0) continue
    const small = kind === 'hit'
    const color = kind === 'break' ? amber : kind === 'final' ? '#ff89af' : ice
    const t = age / (small ? 0.28 : kind === 'break' ? 0.78 : fragmentLife)
    if (t > 1) continue
    c.globalAlpha = (1 - t) * (quiet ? 0.5 : 1)
    c.strokeStyle = color
    c.lineWidth = small ? 2 : 5
    c.beginPath()
    c.arc(x, y, 12 + (small ? 47 : 173) * t, 0, Math.PI * 2)
    c.stroke()
    for (let i = 0; i < (small ? 10 : 41); i++) {
      const radius = 10 + t * (small ? 86 : 250) * (0.38 + (i % 7) * 0.12)
      const size = small ? 4 : 7
      box(
        x + Math.sin(i * 2.4) * radius,
        y + Math.cos(i * 2.4) * radius + t * t * 44,
        size,
        size,
        i % 2 ? color : white,
      )
    }
    c.globalAlpha = 1
    if (!world && (kind === 'kill' || kind === 'final')) {
      c.globalAlpha = 1 - t
      sprite(c, drone, ['#10182a', '#5c7084', '#98afc1', color], x - 49, y - 32 + t * t * 110, 7)
      c.globalAlpha = 1
    }
    if (!small && phase === 'fight' && age < 0.78) {
      const title =
        kind === 'block'
          ? '拦截 +50'
          : kind === 'break'
            ? '破盾  −1'
            : kind === 'final'
              ? '守门者已击败'
              : '击破'
      const row = kind === 'block' ? 481 : y + 91
      box(x - 87, row - 19, 174, 38, '#080f1aee')
      label(title, x, row, 22, color, 'center')
    }
  }
}
const enemies: Enemy[] = []
let phase: Phase = 'title',
  wave = 0,
  stage = 1,
  hp = 100,
  seals = 6
let target: Enemy | undefined
let boost = 0,
  cooldown = 0,
  grace = 0,
  wrong = 0,
  story = 0
let skin = prefs.skin
let paused = false,
  muted = prefs.muted
let audio: AudioContext | undefined
let beat = 0

function music() {
  if (!audio) {
    if (!window.AudioContext) return
    audio = new AudioContext()
    window.setInterval(() => {
      if (!audio || audio.state !== 'running') return
      const osc = audio.createOscillator(),
        gain = audio.createGain()
      const now = audio.currentTime
      osc.frequency.value = [
        147, 220, 294, 330, 175, 262, 349, 294, 131, 196, 262, 330, 110, 220, 247, 196,
      ][beat++ % 16]
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(0.035, now + 0.035)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1)
      osc.connect(gain).connect(audio.destination)
      osc.start()
      osc.stop(now + 1)
    }, 390)
  }
  if (muted || paused) void audio.suspend()
  else void audio.resume()
}

function spawn() {
  phase = 'fight'
  stage = chapter(spot())
  target = undefined
  enemies.length = 0
  const rules = difficulty(round)
  const count = round ? rules.count : [1, 2, 3, 3, 2, 1][wave]
  for (let i = 0; i < count; i++) {
    const elite = round > 0 && i < rules.elites
    const boss = bossRoom()
    let word = boss ? chief() : elite ? veteran() : normal()
    if (wave === 0) {
      if (word === lastTutorial) word = normal()
      lastTutorial = word
    }
    const lane = count === 1 ? 0 : count === 2 ? 2 * i - 1 : i - 1
    enemies.push({
      word,
      boss,
      n: 0,
      lane,
      hit: 0,
      elite,
      x: (boss ? 1080 : 935) + i * 80,
      fire: stage === 0 ? 2.4 + i * 1.2 : boss ? 1.75 : (elite ? 1.35 : 2.2) + i * 1.2,
    })
  }
}
function advance() {
  transition = 0
  if (round) {
    score += 250
    if (round % 2 === 1) {
      round++
      spawn()
      return
    }
  }
  phase = 'travel'
  move = 0
}
function arrive() {
  if (wave === 5) round++
  else wave++
  stage = chapter(spot())
  move = 0
  if (wave === 4) {
    phase = 'story'
    story = 3.7
  } else spawn()
}
function action() {
  if (paused) {
    paused = false
    music()
    return
  }
  if (film) {
    endFilm()
    return
  }
  if (phase === 'title' || phase === 'lost') {
    music()
    hp = 100
    round = score = interval = red = numberError = 0
    shots.length = packs.length = vines.length = 0
    focus = undefined
    effects.length = 0
    retreat = transition = healGlow = move = 0
    seals = 6
    wave = boost = cooldown = grace = wrong = 0
    stats = newStats()
    spawn()
  } else if (phase === 'story') spawn()
}
function typeLetter(key: string) {
  if (transition || !enemies.length) return
  stats.attempts++
  target ??= enemies.filter((e) => e.word.startsWith(key)).sort((a, b) => a.x - b.x)[0]
  if (!target || target.word[target.n] !== key) {
    wrong = 0.55
    hurt(5, '错键')
    return
  }
  wrong = 0
  stats.correct++
  target.n++
  drop(target)
  strike(target)
  if (boost > 0) target.x = Math.min(1080, target.x + 46)
  if (target.n < target.word.length) return
  if (!target.boss || seals === 1) {
    stats.kills++
    if (boost > 0) restore(maxHp * 0.05, '击杀')
  }
  score += target.boss ? (seals === 1 ? 500 : 150) : target.elite ? 200 : 100
  const lastRange = target.x
  enemies.splice(enemies.indexOf(target), 1)
  target = undefined
  if (enemies.length) return
  if (bossRoom() && --seals > 0) {
    spawn()
    recoil = Math.max(130, 1080 - lastRange)
    retreat = 1
  } else transition = bossRoom() ? 1 : stage === 3 ? difficulty(round).next : 0.57
}

function pause() {
  if ((phase === 'lost' && !film) || phase === 'title') return
  paused = true
  void audio?.suspend()
}
window.addEventListener('blur', pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
window.addEventListener('keydown', (event) => {
  if (
    panel.open ||
    event.repeat ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.isComposing
  )
    return
  if (
    !film &&
    !paused &&
    phase === 'fight' &&
    event.key.length === 1 &&
    symbols.includes(event.key)
  ) {
    event.preventDefault()
    pickup(event.key)
    return
  }
  if (event.shiftKey) return
  if (!film && phase === 'lost' && event.code === 'KeyM') {
    phase = 'title'
    stage = 1
    hp = 100
    seals = 6
    wave = round = move = cooldown = score = 0
    packs.length = vines.length = 0
    void audio?.suspend()
    return
  }
  if (!film && phase === 'lost' && event.code === 'KeyR') {
    film = 'ending'
    clock = 0
    return
  }
  if (event.key === 'F1') {
    event.preventDefault()
    options()
    return
  }
  if (paused && event.code === 'KeyQ' && film !== 'ending') {
    finish()
    return
  }
  if (event.key === 'Tab' && phase === 'title') {
    event.preventDefault()
    skin = skin === 'pixel' ? 'original' : 'pixel'
    prefs.skin = skin
    save()
  } else if (event.key === 'Enter') action()
  else if (event.key === 'Escape') {
    if (paused) action()
    else pause()
  } else if (event.key === 'F3') {
    event.preventDefault()
    quiet = !quiet
    prefs.quiet = quiet
    save()
  } else if (event.key === 'F2') {
    event.preventDefault()
    muted = !muted
    prefs.muted = muted
    save()
    music()
  } else if (!paused && !film && phase === 'fight') {
    if (/^[0-9]$/.test(event.key)) digit(event.key)
    else if (event.code === 'Space' && cooldown <= 0) {
      if (enemies.length || shots.length) summon()
    } else if (/^[a-z]$/i.test(event.key)) typeLetter(event.key.toLowerCase())
  }
})

function tick(real: number) {
  effectStep = 0
  if (paused || panel.open) return
  if (film) {
    clock += real
    if (clock >= (film === 'skill' ? 2.35 : 3.6)) endFilm()
    return
  }
  // Presentation keeps moving through travel. Pauses and cut-ins return above.
  weather += real
  if (phase === 'fight' || phase === 'travel') {
    effectStep = real
    for (const item of effects) item.age = item.age < 0 ? 0 : item.age + real
    while (effects.length && effects[0].age >= fragmentLife) effects.shift()
  }
  if (phase === 'travel') {
    move += real / (round ? 2.75 : 1.85)
    if (move >= 1) arrive()
    return
  }
  if (phase === 'story') {
    story -= real
    if (story <= 0) spawn()
    return
  }
  if (phase !== 'fight') return
  stats.elapsed += real
  const dt = worldDelta(real, boost)
  seconds += dt
  boost = Math.max(0, boost - real)
  cooldown = Math.max(0, cooldown - real)
  healGlow = Math.max(0, healGlow - real)
  for (const v of vines) v.age += real
  while (vines.length && vines[0].age >= 0.58) vines.shift()
  for (const p of packs) p.left -= dt
  while (packs.length && packs[0].left <= 0) packs.shift()
  red = Math.max(0, red - real)
  updateShots(dt)
  if (film) return
  if (transition > 0) {
    if (shots.length) return
    transition -= real
    if (transition <= 0) advance()
    return
  }
  retreat = Math.max(0, retreat - dt * 1.6)
  for (const e of enemies) e.hit = Math.max(0, e.hit - real)
  grace = Math.max(0, grace - dt)
  wrong = Math.max(0, wrong - real)
  if (grace > 0 || retreat > 0) return
  for (const e of enemies) {
    e.x -= (stage === 3 ? difficulty(round).speed : [56, 69, 86][stage]) * dt
    if (e.x <= 285 + 7 * (e.boss ? 15 : 7)) {
      hurt(20, '接触')
      grace = 1.3
      enemies.forEach((enemy, i) => (enemy.x = Math.max(enemy.x, 650 + i * 88)))
      break
    }
  }
}
class Night extends Phaser.Scene {
  backgrounds = names.map((_, i) => flatScenery(backdrop(chapter(i)), i))
  surface!: Phaser.Textures.CanvasTexture
  preload() {
    for (const [path, url] of Object.entries({ ...portraits, ...cg })) {
      this.load.image(path.split('/').pop()!, url)
    }
  }
  create() {
    this.surface = this.textures.createCanvas('view', 1280, 720)!
    this.add.image(0, 0, 'view').setOrigin(0)
  }
  previous = performance.now()
  update() {
    const now = performance.now()
    const dt = paused ? 0 : Math.min(0.35, (now - this.previous) / 1000)
    this.previous = now
    tick(dt)
    if (world?.context.isContextLost()) world = undefined
    const travel = phase === 'travel'
    const same = travel && (round > 0 || wave % 2 === 0)
    const crossing = travel && !same
    const index = phase === 'title' ? 2 : spot()
    const view = crossing && move >= 0.5 ? index + 1 : index
    const smooth = move * move * (3 - 2 * move)
    const motion = round ? (same ? move : 0) : same ? smooth : view % 2
    const active = phase === 'fight'
    // One drawing unit is a pixel in the original composition. Expand only the scenery.
    const vw = Math.max(1, document.body.clientWidth)
    const vh = Math.max(1, document.body.clientHeight)
    const fit = Math.min(1, Math.sqrt((1920 * 1080) / (vw * vh)), 3072 / Math.max(vw, vh))
    const width = Math.max(1, Math.round(vw * fit))
    const height = Math.max(1, Math.round(vh * fit))
    if (this.surface.width !== width || this.surface.height !== height) {
      this.scale.resize(width, height)
      this.surface.setSize(width, height)
    }
    const scale = Math.min(width / 1280, height / 720)
    const sceneW = width / scale, sceneH = height / scale
    const padX = (sceneW - 1280) / 2, padY = (sceneH - 720) / 2
    world?.resize(sceneW, sceneH)
    world?.frame(
      chapter(view),
      active ? enemies : [],
      seconds,
      effectStep,
      retreat * recoil,
      Math.max(0, view - 6),
      motion,
      active ? shots : [],
    )
    const c = this.surface.context
    c.imageSmoothingEnabled = false
    const flatIndex = same && move >= 0.5 ? (index === 10 ? 6 : index + 1) : view
    const zoom = world || quiet ? 0 : Math.sin(move * Math.PI) * 85
    c.resetTransform()
    if (world) c.drawImage(world.canvas, 0, 0, width, height)
    else {
      // The fallback scenery has no actors or HUD baked into it.
      const cover = Math.max(width / 1280, height / 720) * (1 + zoom / 640)
      const w = 1280 * cover, h = 720 * cover
      c.drawImage(this.backgrounds[flatIndex], (width - w) / 2, (height - h) / 2, w, h)
    }
    c.setTransform(scale, 0, 0, scale, padX * scale, padY * scale)
    const left = -Math.ceil(padX), span = 1280 - 2 * left
    const { box, label } = brush(c)
    const ink = '#09101d',
      soft = '#a4bfce'
    const tier = hp >= 80 ? 'high' : hp >= 50 ? 'mid' : 'low'
    const tone = boost ? ice : hp >= 80 ? '#aacfff' : hp >= 50 ? amber : '#ff8792'
    const canvas = this.game.canvas
    canvas.dataset.film = film ?? ''
    canvas.dataset.place = names[view]
    canvas.dataset.packs = packs.map((p) => p.key).join('')
    canvas.dataset.skill = [boost.toFixed(2), cooldown.toFixed(2)].join(',')
    canvas.dataset.orbs = JSON.stringify(shots.map((o) => [o.code, o.n, o.left.toFixed(2), o.slot]))
    canvas.dataset.round = String(round)
    canvas.dataset.score = String(score)
    canvas.dataset.elites = enemies
      .filter((e) => e.elite)
      .map((e) => e.word)
      .join(',')
    canvas.dataset.renderer = world ? 'WebGL2' : '2D'
    canvas.dataset.fx = effects
      .filter((e) => e.age < (e.kind === 'hit' ? 0.28 : e.kind === 'break' ? 0.78 : fragmentLife))
      .map((e) => e.kind)
      .join(' ')
    canvas.dataset.depth = enemies.map((e) => aim(e).size.toFixed(1)).join(',')
    canvas.setAttribute(
      'aria-label',
      [
        phase,
        stage,
        hp,
        tier,
        boost ? 'summon' : 'base',
        seals,
        target?.word ?? '-',
        target?.n ?? 0,
        paused ? 'paused' : 'active',
        ...enemies.map((e) => e.word),
      ].join(' '),
    )

    box(left, 0, span, 78, '#080e1cf5')
    label(phase === 'title' ? '新 艾 利 西 恩' : '得分 ' + score, 30, 39, 21, ice)
    label(
      phase === 'title' ? '夜间巡行' : names[view] + (round ? ' · ' + round + ' 波' : ''),
      204,
      39,
      21,
    )
    label(world ? '' : 'WebGL 不可用 · 2D', 466, 39, 16, amber)
    label('设置 [F1]', 678, 39, 17, ice)
    label(quiet ? '低动态 [F3]' : '标准反馈 [F3]', 864, 39, 18, soft)
    label(muted ? '♫ 关  [F2]' : '♫ 开  [F2]', 1236, 39, 20, soft, 'right')
    if (phase === 'fight' && !paused) {
      box(left, 630, span, 90, ink)
      c.save()
      c.translate(8, 260)
      c.scale(0.58, 0.58)
      box(4, 76, 270, 549, '#09101def')
      if (boost) box(15, 98, 250, 500, '#56ffdc22')
      const base = skin + '-' + tier + '.png'
      const art = boost && this.textures.exists('summon-' + base) ? 'summon-' + base : base
      if (this.textures.exists(art)) {
        const img = this.textures.get(art).getSourceImage() as HTMLImageElement

        const scale = Math.min(248 / img.width, 392 / img.height)
        c.imageSmoothingEnabled = skin === 'original'
        c.drawImage(
          img,
          140 - (img.width * scale) / 2,
          418 - (img.height * scale) / 2,
          img.width * scale,
          img.height * scale,
        )
        c.imageSmoothingEnabled = false
        canvas.dataset.art = art
      } else {
        sprite(c, standin, [ink, '#485777', '#bdcedf', tone], 22, 251, 15)
      }
      label('初雪   ' + hp + ' HP', 22, 122, 29, tone)
      for (let i = 0; i < 5; i++) {
        box(32 + i * 44, 149, 39, 9, '#43495d')
        box(32 + i * 44, 149, 39 * Math.max(0, Math.min(1, hp / 20 - i)), 9, tone)
      }
      label(boost ? '召唤中' : hp >= 80 ? '稳定' : hp >= 50 ? '警戒' : '危急', 22, 193, 26, tone)
      c.restore()
      drawPacks(c)
      if (bossRoom()) {
        label('守门者', 390, 124, 22, amber)
        for (let i = 0; i < 6; i++) box(490 + i * 110, 115, 101, 16, i < seals ? amber : '#474557')
      }
      paint(c)
      for (const e of enemies) {
        const { x, y, size } = aim(e)
        if (!world) {
          const p = Math.round((e.boss ? 12 : 6) + (1080 - e.x) / 168 + retreat * 2)
          sprite(
            c,
            drone,
            [ink, '#586783', '#97aabb', e.hit ? white : e === target ? ice : amber],
            x - 7 * p,
            y - 4 * p,
            p,
          )
        }
        const top = Math.max(e.boss ? 194 : 125, y - size * (e.boss ? 1.21 : 0.87) - 43)
        const step = 18 + Math.min(4, Math.floor(size / 35))
        const w = e.word.length * step + 38
        box(x - w / 2, top - 27, w, 54, ink)
        box(x - w / 2, top + 25, w, 4, e === target ? ice : '#67758a')
        if (e.elite) label('精英', x, top - 44, 17, '#ffc286', 'center')
        const start = x - w / 2 + 19
        for (let j = 0; j < e.word.length; j++)
          label(e.word[j], start + j * step, top, step * 1.55, j < e.n ? ice : white)
        if (e === target) box(start + step * e.n, top + 18, step - 2, 3, amber)
      }
      drawShots(c)
      if (red > 0) {
        c.globalAlpha = Math.min(1, red * 4)
        box(0, 78, 11, 552, '#ff755f')
        box(1269, 78, 11, 552, '#ff755f')
        box(540, 532, 200, 41, ink)
        label(damageText, 640, 553, 21, '#ff927a', 'center')
        c.globalAlpha = 1
      }
      const hint = numberError
        ? '请核对来弹数字'
        : wrong
          ? '错键 · 已保留进度' + (target ? '   下一键 ' + target.word[target.n] : '')
          : shots.length
            ? boost
              ? '裂隙共鸣 · 按一个数字拦截'
              : '输入数字拦截来弹   ·   字母进度保留'
            : transition
              ? ''
              : wave === 0
                ? '输入 ' + enemies[0]?.word + '   ·   数字拦截来弹   ·   错字母 −5 HP'
                : wave < 5
                  ? '输入补给符号回血   ·   同首字母优先最近目标'
                  : bossRoom()
                    ? '拼完一词，击退一格'
                    : '击破敌群，坚守教堂外庭'
      label(hint, 32, 675, 22, wrong || grace ? amber : white)
      label(
        boost
          ? '裂隙共鸣 ' + Math.ceil(boost) + 's · 20% 速度 · 冷却 ' + Math.ceil(cooldown) + 's'
          : cooldown
            ? '裂隙共鸣 · 冷却 ' + Math.ceil(cooldown) + 's'
            : '[空格] 裂隙共鸣',
        691,
        675,
        21,
        ice,
      )
      label('[Esc] 暂停', 1235, 675, 21, soft, 'right')
    } else if (!paused && phase === 'lost') renderSummary(c)
    else if (!paused && travel) {
      paint(c)
      c.globalAlpha = crossing
        ? Math.min(1, Math.sin(move * Math.PI) ** 4 * 1.15)
        : world
          ? 0
          : Math.sin(move * Math.PI) ** 6
      box(left, -Math.ceil(padY), span, Math.ceil(sceneH) + 1, ink)
      c.globalAlpha = 1
      box(left, 630, span, 90, ink)
      label('前往  /  ' + names[index === 10 ? 6 : index + 1], 640, 672, 23, ice, 'center')
    } else {
      box(left, 78, span, 642, '#060b1866')
      box(64, 178, 752, 388, '#090f20ed')
      box(64, 178, 7, 388, ice)
      const [heading, line, button] = paused
        ? ['巡行暂停', 'Enter 继续　·　Q 结束本局', '继续']
        : phase === 'title'
          ? ['初雪 · 末班灯火', '切换英文输入，拼出敌人头顶的单词。', '开始巡行']
          : phase === 'story'
            ? [
                '街角的光',
                story > 2 ? '卷帘门缓缓升起，灯管逐盏亮起。' : '初雪：「还有一盏灯。走吧。」',
                '跳过',
              ]
            : ['', '', '']
      label('N E W   E L Y S I U M    /    V5.3', 115, 237, 18, ice)
      label(heading, 110, 321, 64)
      label(line, 115, 406, 24, soft)
      box(115, 464, 263, 60, ice)
      if (phase === 'title') {
        label('[Tab] 立绘 · ' + (skin === 'pixel' ? '像素版' : '原版'), 427, 495, 21, ice)
        const img = this.textures.get(skin + '-high.png').getSourceImage() as HTMLImageElement
        box(887, 144, 284, 456, '#111c2cc7')
        const scale = Math.min(284 / img.width, 456 / img.height)
        c.imageSmoothingEnabled = skin === 'original'
        c.drawImage(
          img,
          1029 - (img.width * scale) / 2,
          372 - (img.height * scale) / 2,
          img.width * scale,
          img.height * scale,
        )
      }
      label('ENTER  ›  ' + button, 246, 495, 22, ink, 'center')
    }
    if (film && !paused) {
      const key = film === 'skill' ? 'summon-' + skin + '-' + tier + '.png' : skin + '-high.png'
      c.save()
      c.beginPath()
      c.rect(0, 0, 1280, 720)
      c.clip()
      cinema(
        c,
        film === 'skill',
        clock / (film === 'skill' ? 2.35 : 3.6),
        quiet,
        (key) =>
          this.textures.exists(key)
            ? (this.textures.get(key).getSourceImage() as HTMLImageElement)
            : undefined,
        key,
      )
      c.restore()
    }
    if (chapter(view) === 1 && !film && !paused && (active || travel)) {
      for (let i = 0; i < Math.ceil(93 * span / 1280); i++) {
        const y = (i * 137 + weather * (i % 2 ? 282 : 364)) % 552
        const x = left + ((i * 391 + weather * 25) % span)
        box(x, 78 + y, 2, Math.min(16, 552 - y), '#bde5ff72')
      }
    }
    c.resetTransform()
    this.surface.refresh()
  }
}
async function boot() {
  try {
    const font = new FontFace('ArkPixel', 'url(' + fontUrl + ')')
    document.fonts.add(await font.load())
    document.fonts.add(await new FontFace('LanternExtras', 'url(' + extraUrl + ')').load())
  } catch (error) {
    console.warn('字体加载失败', error)
  }
  try {
    world = setup()
  } catch (error) {
    console.warn('3D 初始化失败', error)
  }

  new Phaser.Game({
    type: Phaser.CANVAS,
    width: 1280,
    height: 720,
    pixelArt: true,
    input: { mouse: false, touch: false, keyboard: false, gamepad: false },
    audio: { noAudio: true },
    scene: Night,
  })
}
void boot()
