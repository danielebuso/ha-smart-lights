import { icon as i } from './art.js'
import { esc } from './fields.js'
import { levels, offsets } from './model.js'

export function plot(m, s, color, label) {
  const d = offsets(m),
    lo = Math.min(...d),
    hi = Math.max(...d),
    span = 100 + hi - lo
  const v = s.on && s.supply ? s.level : 0,
    L = levels(v, m)
  const paths = m.lights
    .map((id, n) => {
      const left = (hi - d[n]) / span,
        right = (100 + hi - d[n]) / span,
        c = color(id)
      return `<path d="M22 104H${22 + 248 * left}L${22 + 248 * right} 10H270" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" fill="none" stroke-dasharray="${['none', '6 3', '2 3', '10 3 2 3'][n % 4]}"/><circle cx="${22 + 2.48 * v}" cy="${104 - 0.94 * L[n]}" fill="${c}" stroke="var(--paper)" stroke-width="1.5" r="4.3"/>`
    })
    .join('')
  return `<svg class="chart" viewBox="0 0 292 128" role="img" aria-label="${label}">
<g stroke="var(--lines)" fill="none"><path d="M22 10H270M22 57H270M22 104H270M22 10V104M146 10V104M270 10V104"/></g>
<g fill="currentColor" font-size="11" text-anchor="middle"><text x="22" y="121">0%</text><text x="146" y="121">50%</text><text x="270" y="121">100%</text></g>
<path stroke="currentColor" opacity=".55" stroke-dasharray="3 3" d="M${22 + 2.48 * v} 10v94"/>${paths}</svg>`
}

export function updatePreview(root, m, s, devices, dot, changing, tr) {
  const $ = (query) => root.querySelector(query)
  const on = s.on && s.supply,
    vals = levels(on ? s.level : 0, m)
  const valueFor = (id) =>
    vals[m.lights.indexOf(id)] ?? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
  const glow = { main: valueFor(m.lights[0]), other: valueFor(m.lights[1]), room: 0 }
  root.querySelectorAll('[data-glow]').forEach((x) => {
    x.style.opacity = Math.sqrt(glow[x.dataset.glow] / 100)
  })
  $('#slstatus').textContent = !s.supply ? tr('noPower') : on ? tr('lightOn') : tr('lightOff')
  $('.power').setAttribute('aria-pressed', String(on))
  const range = $('[data-range="level"]')
  range.value = s.level
  range.style.setProperty('--p', s.level + '%')
  range.disabled = !s.supply
  $('[data-val="level"]').textContent = s.level + '%'
  $('#slread').innerHTML = m.lights
    .map(
      (id, n) =>
        `<div class="reading">${dot(id)}<span class="grow">${esc(devices[id] || id)}</span><strong>${s.supply ? (vals[n] ? vals[n] + '%' : tr('lightOff')) : tr('offline')}</strong></div>`,
    )
    .join('')
  const relay = $('[data-key="supply"]')
  if (relay) relay.checked = s.supply
  const k = m.knx || {}
  const pending = changing && k.brightness_feedback !== 'always'
  const feedback = [
    k.state ? k.state + ' → ' + Number(on) : '',
    k.brightness_state
      ? k.brightness_state + (pending ? ' · ' + tr('waitingFinal') : ' → ' + (on ? s.level : 0) + '%')
      : '',
  ]
    .filter(Boolean)
    .join(' · ')
  $('.log').innerHTML =
    `<div class="headlog">${i('log')} ${tr('lastAction')}</div><p>${esc(s.logs[0] || tr('waitingCommand'))}</p>${feedback ? '<small>' + tr('feedbackLabel') + ' · ' + feedback + '</small>' : ''}${
      s.logs.length > 1
        ? `<details><summary class="small cursor-interaction">${tr('history')}</summary>` +
          s.logs
            .slice(1)
            .map((l) => '<p class="small">' + esc(l) + '</p>')
            .join('') +
          '</details>'
        : ''
    }`
}
