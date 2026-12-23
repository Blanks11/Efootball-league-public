// Sliding, stretching indicator for every tab group
import './tabGlide.css'

const TABS = '.lp-bar nav>button,.lp-tabs>button,.admin-tabs>.admin-tab,.admin-toggle>button,.gv-switch>button,.efh-bn-item'
const ON = '.is-on,.is-active,.active'
const last = new Map()
let queued = false

function place(group) {
  const on = [...group.children].find((el) => el.matches(TABS) && el.matches(ON))
  let pill = group.querySelector(':scope>.tg-glide')
  group.querySelectorAll(':scope>[data-tg-cur]').forEach((el) => el.removeAttribute('data-tg-cur'))
  if (!on || !on.offsetWidth) { pill?.remove(); return }

  const look = getComputedStyle(on) // read before the button is cleared
  const color = look.backgroundColor
  const radius = look.borderTopLeftRadius
  if (color === 'rgba(0, 0, 0, 0)') { pill?.remove(); return }
  on.setAttribute('data-tg-cur', '')

  const key = group.textContent
  const to = { l: on.offsetLeft, t: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight }
  const fresh = !pill
  if (fresh) {
    pill = document.createElement('span')
    pill.className = 'tg-glide'
    pill.setAttribute('aria-hidden', 'true')
    group.setAttribute('data-tg', '')
    if (getComputedStyle(group).position === 'static') group.style.position = 'relative'
    group.appendChild(pill)
  }
  const from = last.get(key)
  last.set(key, to)
  pill.style.backgroundColor = color
  pill.style.setProperty('border-radius', radius, 'important')
  Object.assign(pill.style, { left: `${to.l}px`, top: `${to.t}px`, width: `${to.w}px`, height: `${to.h}px` })

  if (!from || (from.l === to.l && from.t === to.t)) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const right = to.l > from.l
  // Leading edge runs ahead, trailing edge lags behind
  const lead = 0.82
  const lag = 0.18
  const l = from.l + (to.l - from.l) * (right ? lag : lead)
  const r = from.l + from.w + (to.l + to.w - from.l - from.w) * (right ? lead : lag)
  pill.animate([
    { left: `${from.l}px`, width: `${from.w}px`, transform: 'scaleY(1)', easing: 'cubic-bezier(.4,0,.6,1)' },
    { left: `${l}px`, width: `${r - l}px`, transform: 'scaleY(.9)', offset: 0.45, easing: 'cubic-bezier(.25,.7,.25,1)' },
    { left: `${to.l}px`, width: `${to.w}px`, transform: 'scaleY(1)' },
  ], { duration: 520 })
}

function run() {
  queued = false
  new Set([...document.querySelectorAll(TABS)].map((b) => b.parentElement)).forEach(place)
}
function queue() {
  if (!queued) { queued = true; requestAnimationFrame(run) }
}

new MutationObserver(queue).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-theme'] })
window.addEventListener('resize', queue)
document.fonts?.ready.then(queue)
queue()
