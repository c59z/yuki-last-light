type Preferences = { min: number; max: number; muted: boolean; quiet: boolean; skin: string }
const key = 'yuki.v5'
export const prefs: Preferences = { min: 3, max: 5, muted: false, quiet: false, skin: 'pixel' }
let available = true
function valid(min: number, max: number) {
  return Number.isInteger(min) && Number.isInteger(max) && min >= 3 && max <= 5 && min <= max
}
try {
  const data = JSON.parse(localStorage.getItem(key) || 'null')
  if (data && valid(data.min, data.max)) {
    prefs.min = data.min
    prefs.max = data.max
    prefs.skin = data.skin === 'original' ? 'original' : 'pixel'
    prefs.muted = data.muted === true
    prefs.quiet = data.quiet === true
  }
} catch {
  available = false
}
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(prefs))
    available = true
  } catch {
    available = false
  }
}
export const panel = document.querySelector('dialog')!
const values = [panel.querySelector('#min')!, panel.querySelector('#max')!]
const notice = panel.querySelector('output')!
let selected = 0
let range: number[] = []

function refresh() {
  values.forEach((el, i) => {
    el.textContent = String(range[i])
    el.parentElement!.classList.toggle('selected', i === selected)
  })
  notice.textContent = !valid(range[0], range[1])
    ? '最短不能超过最长'
    : available
      ? '仅在本浏览器保存设置'
      : '存储受限，设置仅本次有效'
}

export function openPanel() {
  selected = 0
  range = [prefs.min, prefs.max]
  refresh()
  panel.showModal()
}

window.addEventListener(
  'keydown',
  (event) => {
    if (!panel.open || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return
    const key = event.key
    if (
      ![
        'Enter',
        'Escape',
        'Tab',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'r',
        'R',
        '3',
        '4',
        '5',
        'F1',
      ].includes(key)
    )
      return
    event.stopImmediatePropagation()
    event.preventDefault()
    if (event.repeat) return
    if (key === 'Escape' || key === 'F1') return panel.close()
    if (key === 'Enter') {
      if (!valid(range[0], range[1])) return
      ;[prefs.min, prefs.max] = range
      save()
      return panel.close()
    }
    if (key === 'Tab' || key === 'ArrowUp' || key === 'ArrowDown') selected = 1 - selected
    else if (key.toLowerCase() === 'r') range = [3, 5]
    else if (key === 'ArrowLeft') range[selected] = Math.max(3, range[selected] - 1)
    else if (key === 'ArrowRight') range[selected] = Math.min(5, range[selected] + 1)
    else range[selected] = Number(key)
    refresh()
  },
  true,
)
