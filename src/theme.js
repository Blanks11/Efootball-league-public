const get = () => { try { return localStorage.getItem('efh_theme') } catch { return null } }
const set = t => {
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#111318' : '#17181c')
}
set(get() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
const b = document.createElement('button')
b.type = 'button'
b.className = 'theme-toggle'
const label = () => { const d = document.documentElement.dataset.theme === 'dark'; b.textContent = d ? '☀️' : '🌙'; b.setAttribute('aria-label', d ? 'Switch to light theme' : 'Switch to dark theme') }
function toggleTheme() {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  set(t); label()
  try { localStorage.setItem('efh_theme', t) } catch {}
}
b.onclick = toggleTheme
window.addEventListener('efh-theme-toggle', toggleTheme)
label()
document.body.appendChild(b)
