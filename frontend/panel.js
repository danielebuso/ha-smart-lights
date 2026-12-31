import { eventDraft, changeEvent, eventFields } from './events.js'
import { btn, esc, inp, select, sw } from './fields.js'
import { discardDraft, pointName, savedDraft, updateField } from './drafts.js'
import { languageOf, translator, errorMessage } from './i18n.js'
import layout from './layout.html'
import { fileId } from './filename.js'
import { plot as curvePlot, updatePreview } from './preview.js'
import { parse as parseYaml, offsets, isLight, actionLabels } from './model.js'
import { projectResults, selectGroup, sourceDraft } from './ets-picker.js'
import { projectIndex, inputCount, outputName } from './ets.js'
import { icon as i, scene } from './art.js'
import { stringify } from 'yaml'

class SmartLightsPanel extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }
  connectedCallback() {
    this.start()
  }
  disconnectedCallback() {
    this.dispose?.()
    this.dispose = null
    this.changeLanguage = null
  }
  set hass(value) {
    this.api = value
    const language = languageOf(value)
    if (this.language !== language) {
      this.language = language
      this.changeLanguage?.()
    }
    this.style.colorScheme = value.themes?.darkMode ? 'dark' : 'light'
    this.start()
  }
  set narrow(value) {
    this._narrow = value
    const bar = this.shadowRoot.querySelector('ha-top-app-bar-fixed')
    if (!bar) return
    bar.toggleAttribute('narrow', value)
    // Keep the app bar on one row, even with long fixture names.
    const points = bar.querySelector('.points')
    if (value) points.removeAttribute('slot')
    else points.slot = 'actionItems'
  }
  start() {
    if (!this.isConnected || !this.api || this.dispose) return
    this.dispose = mount(this)
  }
}
if (!customElements.get('smart-lights-panel')) customElements.define('smart-lights-panel', SmartLightsPanel)

function mount(panel) {
  let tr = translator(panel.language)
  let actions = actionLabels(tr)
  const parse = (text) => parseYaml(text, tr)
  const describe = (error) => errorMessage(error, panel.language)
  const controller = new AbortController()
  const signal = controller.signal
  const request = (args) => panel.api.callWS({ type: 'smart_lights/config', ...args })
  const shadow = panel.shadowRoot
  // The HA router lazy-loads the native app bar on a direct panel URL.
  if (!customElements.get('ha-top-app-bar-fixed')) {
    panel.closest('partial-panel-resolver')?.createLoadingScreen?.()
  }
  shadow.innerHTML = layout
  panel.narrow = panel._narrow ?? false
  const root = shadow.getElementById('sl-ha'),
    $ = (q) => root.querySelector(q),
    all = (q) => root.querySelectorAll(q)
  const banner = $('.notice')
  const devices = {},
    buttons = {},
    supplies = {}
  let rooms = [],
    room = 0,
    virtual = [],
    code = false,
    adding = false,
    expanded = new Set(),
    notice = '',
    warning = '',
    timer,
    hold = false
  let s,
    m,
    doc,
    newFile = false,
    busy = false,
    knxWarning = ''
  let { title, findGA, byId, lookup, dpt, candidates } = projectIndex(null)
  let unsubscribe,
    subscribing = false,
    heard = null
  function loadInventory() {
    for (const list of [devices, buttons, supplies]) for (const k of Object.keys(list)) delete list[k]
    for (const [id, state] of Object.entries(panel.api.states)) {
      if (virtual.includes(id)) continue
      const label = (state.attributes.friendly_name || id) + ' · ' + id
      if (id.startsWith('event.')) buttons[id] = label
      if (id.startsWith('light.')) devices[id] = label
      if (/^(light|switch)\./.test(id)) supplies[id] = label
    }
  }
  async function loadProject() {
    let data
    try {
      if (panel.api.config?.components && !panel.api.config.components.includes('knx')) throw Error()
      data = await panel.api.callWS({ type: 'knx/get_knx_project' })
      knxWarning = data?.group_addresses ? '' : 'importProject'
    } catch {
      knxWarning = 'projectUnavailable'
    }
    ;({ title, findGA, byId, lookup, dpt, candidates } = projectIndex(data))
  }
  let loadWarning
  function showWarning() {
    banner.textContent = loadWarning ? tr('notApplied') + ' ' + describe(loadWarning) : ''
  }
  function openDocs(snapshot, selected) {
    virtual = snapshot.virtual
    loadInventory()
    rooms = Object.entries(snapshot.files).map(([id, file]) => savedDraft(id, file))
    room = Math.max(
      0,
      rooms.findIndex((item) => item.id === selected),
    )
    loadWarning = snapshot.error_details || snapshot.error
    showWarning()
    newFile = !rooms.length
    s = null
    adding = false
    flow = null
    code = false
    expanded.clear()
    addMenu = false
    render()
  }
  async function reload() {
    if (dirty() && !window.confirm(tr('discardReload'))) return
    const selected = s?.id
    try {
      busy = true
      root.inert = true
      const [snapshot] = await Promise.all([request({}), loadProject()])
      notice = ''
      openDocs(snapshot, selected)
    } catch (error) {
      banner.textContent = describe(error)
    } finally {
      busy = false
      root.inert = false
    }
  }
  function dirty() {
    if (newFile)
      return Array.from(all('.settings input, .settings select, .settings textarea')).some((el) => el.value)
    return !!(s && (s.saved !== s.txt || !s.revision)) || !!flow
  }
  function nav() {
    $('[data-a="new"]').hidden = newFile
    const picker = $('.points')
    picker.hidden = !rooms.length
    if (!rooms.length) {
      picker.replaceChildren()
      return
    }
    const seen = new Map()
    const options = rooms.map((item, n) => {
      const count = (seen.get(item.name) || 0) + 1
      seen.set(item.name, count)
      const label = count === 1 ? item.name : item.name + ' (' + count + ')'
      return { value: String(n), label }
    })
    if (customElements.get('ha-select')) {
      const select = document.createElement('ha-select')
      select.setAttribute('aria-label', tr('fixture'))
      select.options = options
      select.value = String(room)
      select.addEventListener('selected', (ev) => switchFile(Number(ev.detail.value)))
      picker.replaceChildren(select)
    } else {
      const select = document.createElement('select')
      select.setAttribute('aria-label', tr('fixture'))
      select.dataset.key = 'file'
      for (const { value, label } of options) select.add(new Option(label, value))
      select.value = String(room)
      picker.replaceChildren(select)
    }
  }
  function blank() {
    $('.heading').innerHTML = `<h2>${tr('newFixture')}</h2>` + action('import', tr('pasteYaml'), 'code-tags')
    $('.settings').innerHTML =
      '<div class="block stack sourceForm startFields">' +
      draftInput(tr('fixtureName'), 'label', '', tr('fixtureExample')) +
      select(tr('firstBulb'), 'first', { '': tr('chooseEntity'), ...devices }, '') +
      `<small>${tr('startsDisabled')}</small></div>` +
      `<div class="code paste" hidden><textarea rows="12" aria-label="${tr('yamlImport')}" placeholder="${tr('pasteHere')}" spellcheck="false"></textarea><small>${tr('reviewBeforeSaving')}</small></div>` +
      `<details class="block sourceForm fileOptions"><summary>${tr('advanced')}</summary>` +
      '<div class="stack">' +
      `<label class="field"><span>${tr('yamlFileName')}</span>` +
      `<input type="text" data-draft="slug" placeholder="${tr('automatic')}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>` +
      `<small>${tr('filenameHelp')}</small></div></details>`
    $('aside').innerHTML = ''
    $('footer').innerHTML =
      '<div class="line">' +
      (rooms.length ? action('back', tr('cancel')) : '') +
      primary('create', tr('configure')) +
      '</div>'
    $('.issue').hidden = true
  }
  function savedIds() {
    return new Set(rooms.filter((item) => item.revision).map((item) => item.id))
  }
  function previewFileId() {
    const name = $('.paste').hidden
      ? $('[data-draft=label]').value.trim()
      : pointName($('.paste textarea').value, '')
    $('[data-draft=slug]').placeholder = name ? fileId(name, '', savedIds(), tr) + '.yaml' : tr('automatic')
  }
  function create() {
    const importing = !$('.paste').hidden
    const name = $('[data-draft=label]').value.trim()
    const light = $('[data-key=first]').value
    const slug = $('[data-draft=slug]')
    const override = slug.value.trim()
    let label
    try {
      if (!importing && (!name || [...name].length > 48)) throw Error(tr('nameLength'))
      if (!importing && !light) throw Error(tr('firstRequired'))
      const txt = importing
        ? $('.paste textarea').value
        : stringify({ name, enabled: false, lights: [light], controls: [], power: [] })
      label = parse(txt).model.name.trim()
      const id = fileId(label, override, savedIds(), tr)
      room = rooms.length
      rooms.push({
        id,
        name: label,
        override,
        revision: '',
        saved: '',
        txt,
        good: txt,
        on: true,
        level: 65,
        supply: true,
        logs: [],
      })
    } catch (error) {
      $('.issue').hidden = false
      $('.issue').textContent = error.message
      if (label && override) {
        $('.fileOptions').open = true
        slug.focus()
      }
      return
    }
    newFile = false
    code = false
    render()
  }
  function switchFile(index, createNew = false) {
    if (dirty() && !window.confirm(tr('discardChanges'))) {
      nav()
      return
    }
    if (s && (s.txt !== s.saved || !s.revision)) discardDraft(rooms, room)
    if (index >= rooms.length) index = 0
    room = index
    newFile = createNew || !rooms.length
    code = false
    flow = null
    notice = ''
    adding = false
    expanded.clear()
    addMenu = false
    s = null
    loadInventory()
    render()
  }
  async function save(deleting = false) {
    if (!s || busy || flow || (!deleting && warning)) return
    if (deleting && !window.confirm(tr('deleteConfirm', { file: s.id + '.yaml' })))
      return
    if (!deleting && m.enabled) {
      let active = false
      try {
        active = parse(s.saved).model.enabled
      } catch {}
      if (
        !active &&
        !window.confirm(
          tr('enableConfirm'),
        )
      )
        return
    }
    try {
      busy = true
      root.inert = true
      const snapshot = await request({
        op: deleting ? 'delete' : 'save',
        slug: s.id,
        revision: s.revision,
        ...(deleting ? {} : { text: s.txt }),
      })
      notice = deleting ? tr('deleted') : snapshot.error ? tr('savedPending') : tr('saved')
      openDocs(snapshot, s.id)
    } catch (e) {
      $('.issue').textContent = describe(e)
      $('.issue').hidden = false
    } finally {
      busy = false
      root.inert = false
    }
  }
  function sync() {
    s = rooms[room]
    try {
      ;({ doc, model: m } = parse(s.txt))
      s.good = s.txt
      warning = ''
      if (s.name !== m.name.trim()) {
        s.name = m.name.trim()
        if (!s.revision && !s.override) s.id = fileId(s.name, '', savedIds(), tr)
        nav()
      }
    } catch (err) {
      warning = err.message
      if (s.good) ({ doc, model: m } = parse(s.good))
      else {
        m = null
        doc = null
      }
    }
  }
  function stopListen() {
    if (unsubscribe) {
      Promise.resolve(unsubscribe()).catch(() => {})
      unsubscribe = null
    }
  }
  function handleSignal(t) {
    if (!waiting() || !/^incoming$/i.test(t.direction) || t.telegramtype !== 'GroupValueWrite') return
    const found = lookup(t.destination)
    const g = found?.group
    const key = found?.role
    const isMatch =
      g &&
      !g.unlinked &&
      (flow.power
        ? g.output && ['address', 'state'].includes(key)
        : g.inputs && ['address', 'dim'].includes(key))
    if (isMatch) {
      flow.source = g.id
      flow.capture = key
      selectGroup(flow, g, m)
      if (key === 'dim') {
        flow.enableDim = true
        flow.dim = g.dim
      }
      flow.error = usedBy(g)
    } else {
      if (typeof t.payload !== 'number' || t.payload < 0 || t.payload > 15) return
      if (found || (t.dpt_main && ![1, 3].includes(t.dpt_main))) return
      if (flow.power && (t.dpt_main === 3 || t.payload > 1)) return
      heard = { ga: t.destination, dim: t.dpt_main === 3 || t.payload > 1 }
      flow.capture = 'unmapped'
    }
    showSource()
  }
  async function listen() {
    if (!waiting() || unsubscribe || subscribing || signal.aborted) return
    subscribing = true
    try {
      if (panel.api.config?.components && !panel.api.config.components.includes('knx')) throw Error()
      unsubscribe = await panel.api.connection.subscribeMessage(handleSignal, {
        type: 'knx/subscribe_telegrams',
      })
      if (!waiting() || signal.aborted) stopListen()
    } catch {
      if (waiting() && $('.draftError'))
        $('.draftError').textContent = tr('listenError')
    } finally {
      subscribing = false
    }
  }
  function listener() {
    const f = flow,
      g = byId(f.source)
    if (f.capture === 'unmapped') {
      return (
        note(tr('unmappedTelegram') + ' · ' + heard.ga) +
        btn('ets-bind-address', tr('useSwitch'), 'soft') +
        (f.power ? btn('ets-bind-state', tr('useState')) : btn('ets-bind-dim', tr('useDim'))) +
        btn('ets-repeat', tr('retry'))
      )
    }
    if (f.capture) {
      return (
        `<div class="line detectedGroup">${i('check')}<div class="grow"><strong>${esc(g.meta[f.capture].name)}</strong><small>${esc(g[f.capture])} · DPT ${esc(dpt(g, f.capture))}</small></div>${btn('ets-repeat', tr('retry'), 'compact')}</div>` +
        review(g)
      )
    }
    return (
      `<div class="listening line"><span class="bubble wireless">${i('radio')}</span><div class="grow"><strong>${tr('listening')}</strong><small>${f.power ? tr('waitingRelay') : tr('pressToListen')}</small></div></div>` +
      note(tr('listenHelp'))
    )
  }

  const action = (id, label, icon = '') =>
    `<ha-button data-a="${id}" appearance="plain">${icon ? `<ha-icon slot="start" icon="mdi:${icon}"></ha-icon>` : ''}${label}</ha-button>`
  const primary = (id, label, disabled = false) =>
    `<ha-button data-a="${id}" ${disabled ? 'disabled' : ''}>${label}</ha-button>`
  const iconButton = (id, label, icon) =>
    `<ha-icon-button data-a="${id}" label="${label}"><ha-icon icon="mdi:${icon}"></ha-icon></ha-icon-button>`
  function feedbackOptions() {
    return `<details class="fileOptions feedbackOptions"><summary>${tr('advanced')}</summary>` +
      '<div class="stack"><div class="feedbackMode"></div>' +
      `<small>${tr('feedbackHelp')}</small></div></details>`
  }
  function initFeedbackPicker() {
    const host = $('.feedbackMode')
    if (!host) return
    const label = tr('brightnessFeedback')
    const options = { final: tr('final'), always: tr('always') }
    const value = (flow || m.knx).brightness_feedback || 'final'
    if (!customElements.get('ha-select')) {
      host.innerHTML = select(label, 'knx.brightness_feedback', options, value)
      return
    }
    const field = document.createElement('ha-select')
    field.label = label
    field.options = Object.entries(options).map(([value, label]) => ({ value, label }))
    field.value = value
    field.addEventListener('selected', (ev) => {
      field.value = ev.detail.value
      setFeedbackMode(field.value)
    })
    host.append(field)
  }
  function setFeedbackMode(value) {
    if (flow) {
      flow.brightness_feedback = value
      return
    }
    setField('knx.brightness_feedback', value === 'always' ? value : undefined)
    commit()
    issue()
  }
  function range(name, k, val, max = 100, min = 0, unit = '%') {
    return `<label><span class="line spread"><span>${name}</span><strong class="out" data-val="${k}">${val}${unit}</strong></span><input class="cursor-interaction" type="range" min="${min}" max="${max}" data-range="${k}" value="${val}" style="--p:${((val - min) * 100) / (max - min)}%"></label>`
  }
  function setField(key, v) {
    updateField(doc, key, v)
  }
  function commit() {
    const old = m
    s.txt = String(doc)
    sync()
    if (!warning && powerID(m.power) !== powerID(old.power)) {
      s.supply = true
    }
    notice = ''
  }
  function log(t) {
    s.logs.unshift(t)
    s.logs.length = Math.min(5, s.logs.length)
  }
  function issue() {
    $('.issue').hidden = !warning
    $('.issue').textContent = warning
    $('.heading [data-a="mode"]').disabled = !!warning && code
    $('footer').innerHTML =
      `${s.revision ? iconButton('delete', tr('deleteFixture'), 'delete-outline') : ''}<span class="msg" role="status">${notice ? i('check') + esc(notice) : s.saved !== s.txt ? `<small>${tr('unsaved')}</small>` : ''}</span><div class="line">${s.txt !== s.saved ? action('cancel', tr('cancel')) : ''}${primary('save', tr('save'), warning)}</div>`
  }
  function fold(id, ic, title, detail, body) {
    const open = expanded.has(id)
    return (
      btn(
        'fold-' + id,
        i(ic) + `<span class="grow">${title}<small>${esc(detail)}</small></span>` + i('down'),
        'fold',
        `aria-expanded="${open}"`,
      ) + (open ? '<div class="stack extra">' + body + '</div>' : '')
    )
  }
  function editor() {
    $('.heading').innerHTML =
      `<h2>${code ? tr('yamlEditor') : tr('configuration')}</h2>${action('mode', code ? tr('visual') : 'YAML', code ? 'form-select' : 'code-tags')}`
    if (code) {
      $('.settings').innerHTML =
        `<div class="code"><div class="line spread wrap"><span class="filename">${esc(s.id)}.yaml</span>${action('copy', tr('copy'), 'content-copy')}</div><textarea aria-label="${tr('yamlConfiguration')}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" rows="${Math.max(11, s.txt.split(String.fromCharCode(10)).length)}"></textarea><small class="validation" role="status"></small></div>`
      $('textarea').value = s.txt
      yamlStatus()
      return
    }
    const k = m.knx || {},
      b = m.brightness || {}
    const dim = m.controls.some(supportsDim)
    const fb = !!(k.state || k.brightness_state)
    const many = m.lights.length > 1
    const list = m.lights
      .map((id, n) => {
        const choices = { ...devices, [id]: devices[id] || id }
        const opts = Object.fromEntries(
          Object.entries(choices).filter(
            ([v]) => v === id || (!m.lights.includes(v) && !m.power.some((x) => x.entity === v)),
          ),
        )
        return `<div class="line lampRow">${many ? dot(id) : ''}${select(tr('bulb') + (many ? ' ' + (n + 1) : ''), 'lights.' + n, opts, id)}${many ? btn('remove-' + n, i('minus'), 'round', 'aria-label="' + esc(tr('removeLight', { name: devices[id] || id })) + '"') : ''}</div>`
      })
      .join('')
    const lamps = `<div class="block stack">${sw(tr('enableFixture'), 'enabled', !!m.enabled, m.enabled ? tr('enabledHelp') : tr('disabledHelp'))}${inp(tr('name'), 'name', m.name)}
 <div class="stack lamps">${list}</div>
 <div class="line spread"><small class="grow">${many ? tr('lightCount', { count: m.lights.length }) : esc(m.lights[0])}</small>${btn('lamp', adding ? tr('cancel') : i('plus') + tr('addLight'), 'compact')}</div>
 ${adding ? newLamp() : ''}</div>`
    const curve = many
      ? fold(
          'curve',
          'chart',
          tr('distribution'),
          summary(),
          `
 <div class="plot"></div>
 <div class="stack levels">${m.lights.map((id, n) => signedSlider(id, n)).join('')}</div>
 <small>${tr('offsetHelp')}</small>`,
        )
      : ''
    const travel = select(
      tr('travelTime'),
      'brightness.travel_seconds',
      Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, i + 1 + ' s'])),
      String(b.travel_seconds || 4),
    )
    const dimForm =
      (dim ? travel : '') +
      sw(
        tr('restore'),
        'brightness.restore',
        b.restore !== false,
        tr('restoreHelp'),
      )
    const dimSection = fold(
      'dim',
      'sun',
      tr('brightness'),
      [
        dim ? (b.travel_seconds || 4) + ' s' : tr('appOnly'),
        b.restore !== false ? tr('lastLevel') : tr('fullLevel'),
      ].join(' · '),
      dimForm,
    )
    const feedback =
      fb && !m.controls.some((c) => c.address)
        ? fold(
            'feedback',
            'feedback',
            tr('feedback'),
            [k.state, k.brightness_state].filter(Boolean).join(' · '),
            `<small>${tr('feedbackWithoutKnx')}</small>` +
              (k.brightness_state ? feedbackOptions() : '') +
              btn('mode', i('yaml') + tr('editYaml'), 'soft'),
          )
        : ''
    $('.settings').innerHTML = lamps + commandForm() + supplyForm() + curve + dimSection + feedback
    initFeedbackPicker()
  }
  function newLamp() {
    const available = Object.entries(devices).filter(
      ([id]) => !m.lights.includes(id) && !m.power.some((x) => x.entity === id),
    )
    return `<div class="adder stack">${select(tr('chooseLight'), 'newLamp', { '': tr('select'), ...Object.fromEntries(available), custom: tr('otherLight') }, '')}<div class="customLamp stack" hidden>${inp(tr('entityId'), 'newId', 'light.')}<div class="line spread"><small class="addError" role="alert"></small>${btn('customAdd', tr('add'), 'soft compact')}</div></div></div>`
  }
  function singleSupply() {
    return m.power.length === 1 ? m.power[0] : undefined
  }
  function powerID(list) {
    return list.map((p) => p.entity || p.switch).join('|')
  }
  function powerTitle(p) {
    return p.entity ? supplies[p.entity] || p.entity : findGA(p.switch)?.label || tr('knxRelay') + ' · ' + p.switch
  }
  const color = (id) => {
    const n = Object.keys(devices).indexOf(id)
    return (
      ['#179ee4', '#e59028', '#1ea788', '#bd80e7', '#dc607b', '#238cdb', '#43b89c', '#db7c34'][n] ||
      'hsl(' + [...id].reduce((v, c) => (v * 31 + c.charCodeAt(0)) % 360, 0) + ' 63% 55%)'
    )
  }
  const dot = (id) => `<span class="dot" style="background:${color(id)}"></span>`
  const signed = (d) => (d < 0 ? '−' : d > 0 ? '+' : '') + Math.abs(d) + ' pt'
  function summary() {
    const a = offsets(m),
      spread = Math.max(...a) - Math.min(...a)
    return spread ? tr('offsetSpread') + ' · ' + spread + ' pt' : tr('equalBrightness')
  }
  function signedSlider(id, n) {
    const value = m.brightness?.offsets?.[id] || 0
    return `<label class="offset"><span class="line">${dot(id)}<span class="grow">${esc(devices[id] || id)}</span><strong class="out" data-val="shift${n}">${signed(value)}</strong></span>
 <input aria-label="${esc(tr('offsetLabel', { name: devices[id] || id }))}" class="cursor-interaction" type="range" min="-100" max="100" step="1" value="${value}" data-range="shift${n}" style="--inkbar:${color(id)};--p:${50 + value / 2}%"></label>`
  }
  function sourceMark(g) {
    return fromProject(g) ? '<span class="projectMark">' + i('tree') + 'ETS</span>' : ''
  }
  function supplyForm() {
    const p = singleSupply(),
      g = findGA(p?.switch)
    if (m.power.length > 1)
      return fold(
        'supply',
        'plug',
        tr('power'),
        tr('powerCount', { count: m.power.length }),
        m.power.map((entry) => '<span>' + esc(powerTitle(entry)) + '</span>').join('') +
          btn('mode', i('yaml') + tr('editYaml'), 'soft'),
      )
    const label = !p ? tr('directPower') : powerTitle(p)
    const subtitle = p
      ? (p.entity ? 'Home Assistant' : g?.output ? tr('knxRelay') + ' · ' + g.output : tr('knxRelay')) +
        (p.keep_on ? ' · ' + tr('staysOn') : ' · ' + tr('followsLight'))
      : tr('bulbPowered')
    const head = `<span class="bubble hot">${i('plug')}</span><span class="grow"><strong>${esc(label)}</strong><small>${esc(subtitle)}</small></span>${sourceMark(g)}${i('next')}`
    const suggested = !p && suggestedRelay()
    const offer = suggested
      ? btn(
          'suggestPower',
          i('link') +
            `<span class="grow"><strong>${tr('suggestedRelay')}</strong><small>` +
            esc(suggested.label) +
            ' · ' +
            suggested.output +
            '</small></span>' +
            i('next'),
          'offer',
        )
      : ''
    return `<div class="block stack controls supplyGroup"><h3>${tr('power')}</h3>${btn('supplyEdit', head, 'ctrlHead')}${offer}</div>`
  }
  // Il nome suggerisce un abbinamento. Solo l'utente può confermare cosa alimenta.
  function suggestedRelay() {
    const group = m.controls.map((c) => findGA(c.address)).find((g) => g?.suggestion)
    if (!group) return
    const relay = byId(group.suggestion)
    if (!m.controls.some((c) => c.address === relay.address)) return relay
  }
  let addMenu = false
  const supportsDim = (c) => !!(c.dim || c.hold)
  const controlIcon = (c) =>
    '<span class="bubble ' + (c.entity ? 'wireless' : '') + '">' + i(c.entity ? 'remote' : 'wall') + '</span>'
  const signalName = (e) =>
    new Map([
      ['single', tr('singlePress')],
      ['double', tr('doublePress')],
      ['long_press', tr('longPress')],
    ]).get(e) || e
  function signalSummary(c) {
    const g = findGA(c.address)
    const source = c.entity
      ? signalName(c.event)
      : fromProject(g) && g.inputs
        ? 'KNX · ' + inputCount(g, tr)
        : 'KNX · ' + c.address
    return (
      source + (c.entity || !c.dim ? ' · ' + actions[c.action] : '') + (supportsDim(c) ? ' · ' + tr('dimming') : '')
    )
  }
  function commandForm() {
    const rows = m.controls
      .map((c, n) => {
        const head =
          controlIcon(c) +
          '<span class="grow"><strong>' +
          esc(c.name) +
          '</strong><small>' +
          esc(signalSummary(c)) +
          '</small></span>' +
          sourceMark(findGA(c.address)) +
          i('next')
        return '<div class="ctrl">' + btn('edit-' + n, head, 'ctrlHead') + '</div>'
      })
      .join('')
    return `<div class="block stack controls">
 <div class="line spread"><h3>${tr('controls')}</h3>${btn('addControl', addMenu ? tr('cancel') : i('plus') + tr('addControl'), 'compact')}</div>
 ${addMenu ? '<div class="stack">' + select(tr('newSource'), 'newControl', { '': tr('chooseSource'), knx: tr('knxSource'), zigbee: tr('zigbeeSource'), event: tr('eventSource') }, '') + '</div>' : ''}
 <div>${rows || `<small>${tr('appControl')}</small>`}</div>
 </div>`
  }
  function waiting() {
    return flow?.kind === 'knx' && flow.tab === 'listen' && !flow.capture
  }
  let flow = null
  const fromProject = (g) => !!g && !g.unlinked
  function editSource(n) {
    addMenu = false
    adding = false
    flow = sourceDraft(m, n, findGA)
  }
  function usedBy(g) {
    const f = flow
    const n = m.controls.findIndex((c, j) => j !== f.n && c.address === g.address)
    if (n !== -1) return tr('usedBy', { name: m.controls[n].name })
    if (!f.power && m.power.some((p) => p.switch === g.address)) return tr('powerInUse')
    return ''
  }
  function projectList() {
    return projectResults(flow, candidates(flow.power), usedBy, flow.power && suggestedRelay(), tr)
  }
  function picker() {
    return `<div class="stack selectList">
  <div class="line projectName">${i('tree')}<strong>${esc(title || tr('project'))}</strong></div>
  <label class="searchField">${i('find')}<input type="search" data-draft="query" placeholder="${tr('searchPlaceholder')}" aria-label="${tr('searchProject')}" autocomplete="off" value="${esc(flow.query)}"></label>
  ${knxWarning ? note(tr(knxWarning)) : ''}<div class="matches" aria-live="polite">${projectList()}</div>
 </div>`
  }
  const draftInput = (label, key, val, hint = '') =>
    `<label class="field grow"><span>${label}</span><input type="text" data-draft="${key}" placeholder="${esc(hint)}" autocomplete="off" spellcheck="false" value="${esc(val)}"></label>`
  const note = (t, warn = false) =>
    `<div class="line knxNote ${warn ? 'warn' : ''}">${i('info')}<span>${esc(t)}</span></div>`
  function infoRow(role, g) {
    const f = flow
    let label = {
      address: f.power ? tr('control') : tr('switchLight'),
      dim: tr('dimming'),
      state: f.power ? tr('relayState') : tr('lightState'),
      brightness_state: tr('brightness'),
    }[role]
    return `<div class="matchRow">
 <span>${label}</span>
 <div>${esc(g.meta[role].name)}${f.advanced ? '<small>' + esc(g[role]) + ' · DPT ' + esc(dpt(g, role)) + '</small>' : ''}</div>
 </div>`
  }
  function detailedMap(g) {
    const f = flow
    const active = f.power
      ? g.state
        ? ['address', 'state']
        : ['address']
      : [
          'address',
          ...(f.enableDim && g.dim ? ['dim'] : []),
          ...(f.feedback
            ? [...(f.state ? ['state'] : []), ...(f.enableDim && f.brightness_state && g.brightness_state ? ['brightness_state'] : [])]
            : []),
        ]
    const source = f.power ? (g.device || tr('actuator')) + ' · ' + g.channel : g.inputs?.join('  /  ') || ''
    const detail = `<div class="technical"><small>${f.power ? tr('actuator') : tr('knxInputs')}</small><div>${esc(source)}</div></div>`
    return `<div class="mapping">
  <div class="line spread"><strong>${tr('mappings')}</strong>${btn('ets-details', (f.advanced ? tr('hide') : tr('addressesDpt')) + i('down'), 'compact more', 'aria-expanded="' + f.advanced + '"')}</div>
  ${active.map((role) => infoRow(role, g)).join('')}
  ${f.advanced && source ? detail : ''}
 </div>`
  }
  function sharedNote(g) {
    if (!g?.inputs || !g.receivers) return ''
    if (g.receivers > 1) return note(tr('multipleReceivers', { count: g.receivers }), true)
    return note(
      flow.power
        ? tr('directOutput')
        : tr('directRelay', { output: g.output }),
      true,
    )
  }
  function groupHeader(g) {
    const f = flow
    const info = (title || tr('project')) + ' · ' + (f.power ? outputName(g, tr) : inputCount(g, tr))
    return `<div class="line activeGroup">
  <span class="bubble">${i(f.power ? 'plug' : 'wall')}</span>
  <div class="grow"><strong>${esc(g.label)}</strong><small>${esc(info)}</small></div>
  ${f.tab === 'ets' ? btn('ets-change', tr('change'), 'compact') : ''}
 </div>`
  }
  function keepChoice() {
    return sw(
      tr('keepOn'),
      'draft.keep_on',
      flow.keep_on,
      flow.keep_on
        ? tr('keepOnHelp')
        : tr('cutPowerHelp'),
    )
  }
  function choices(g) {
    const f = flow,
      manual = f.tab === 'manual'
    if (f.power) return keepChoice()
    const fb = lookup(m.knx?.state)?.name || m.knx?.state || m.knx?.brightness_state
    const dimAvailable = manual || g?.dim
    const fbAvailable = manual || (g && !g.receivers && (g.state || (f.enableDim && g.brightness_state)))
    const fbHint = f.otherFeedback
      ? f.feedback
        ? tr('replaceFeedback')
        : esc(tr('keepFeedback', { source: fb }))
      : tr('syncHelp')
    const destinations = !manual && fbAvailable
      ? [g.meta.state, ...(f.enableDim ? [g.meta.brightness_state] : [])]
          .filter(Boolean)
          .map(target => esc(target.name + ' · ' + target.address))
          .join(' / ')
      : ''
    const action = select(tr('action'), 'draft.action', actions, f.action)
    const dim = dimAvailable
      ? sw(
          tr('enableDim'),
          'draft.enableDim',
          f.enableDim,
          f.enableDim && !manual ? tr('dimHelp') : '',
        )
      : ''
    const feedback = fbAvailable
      ? sw(tr('syncKnx'), 'draft.feedback', f.feedback, fbHint + (destinations ? '<br>' + destinations : ''))
      : ''
    return (
      action +
      dim +
      (manual && f.enableDim ? draftInput(tr('dimmingDpt'), 'dim', f.dim, '4/2/11') : '') +
      feedback +
      (manual && f.feedback
        ? `<div class="dual">${draftInput(tr('optionalState'), 'state', f.state, '4/1/11')}${draftInput(tr('optionalBrightness'), 'brightness_state', f.brightness_state, '4/4/11')}</div>`
        : '') +
      (fbAvailable && f.feedback && (manual || (f.enableDim && f.brightness_state)) ? feedbackOptions() : '')
    )
  }
  function review(g) {
    const f = flow
    const physical =
      f.power && !g.inputs
        ? note(tr('verifyOutput', { output: g.output, name: m.name }))
        : ''
    return (
      groupHeader(g) +
      sharedNote(g) +
      detailedMap(g) +
      physical +
      choices(g) +
      (!f.power && f.advanced ? draftInput(tr('controlName'), 'name', f.name) : '')
    )
  }
  function manual() {
    const f = flow
    const name = f.power ? '' : draftInput(tr('controlName'), 'name', f.name, tr('knxButton'))
    return (
      name +
      `<div class="${f.power ? 'dual' : 'stack'}">${draftInput(f.power ? tr('relayControl') : tr('switchingDpt'), 'address', f.address, f.power ? '6/0/8' : '4/0/11')}${f.power ? draftInput(tr('optionalRelayState'), 'state', f.state, '6/1/8') : ''}</div>` +
      '<small class="resolved"></small>' +
      choices()
    )
  }
  function resolveManual() {
    const e = $('.resolved')
    if (!e) return
    const g = findGA(flow.address)
    e.textContent = g?.unlinked
      ? tr('noActuator')
      : g
        ? (title || tr('project')) +
          ' · ' +
          g.meta.address.name +
          (g.output && g.inputs ? ' · ' + tr('connectedRelay', { output: g.output }) : '')
        : flow.address
          ? tr('unknownAddress')
          : ''
  }
  function haSource() {
    const f = flow
    const custom = (!!f.entity && !(f.entity in supplies)) || f.custom
    const opts = { '': tr('select'), ...supplies, custom: tr('enterEntity') }
    return (
      select(tr('powerEntity'), 'draft.chooseEntity', opts, custom ? 'custom' : f.entity) +
      (custom ? draftInput(tr('entityId'), 'entity', f.entity, tr('plugExample')) : '') +
      keepChoice()
    )
  }
  function showSource() {
    const f = flow
    if (f.kind === 'event') {
      $('.heading').innerHTML = iconButton('ets-close', tr('back'), 'arrow-left') +
        '<h2>' + tr('eventEntity') + '</h2>' +
        (f.edit ? iconButton('ets-delete', tr('removeControl'), 'delete-outline') : '')
      $('.settings').innerHTML = '<div class="block stack sourceForm">' +
        eventFields(f, buttons, panel.api.states, tr) +
        '<small class="draftError" role="alert">' + esc(f.error) + '</small></div>'
      $('.issue').hidden = true
      $('footer').innerHTML = '<div class="line">' + action('ets-close', tr('cancel')) +
        primary('ets-confirm', tr('confirm')) + '</div>'
      return
    }
    const tabs = { ets: tr('project'), listen: tr('listen'), manual: tr('manual') }
    const tabRow = `<div class="methods" aria-label="${tr('method')}">${Object.entries(tabs)
      .map(([v, title]) =>
        btn(
          'ets-tab-' + v,
          i({ ets: 'tree', listen: 'radio', manual: 'form' }[v]) + title,
          '',
          'aria-pressed="' + (v === f.tab) + '"',
        ),
      )
      .join('')}</div>`
    const back = iconButton('ets-close', tr('back'), 'arrow-left')
    const remove = !f.power && f.edit ? iconButton('ets-delete', tr('removeKnx'), 'delete-outline') : ''
    $('.heading').innerHTML =
      `<div class="line">${back}<h2>${f.power ? tr('power') : f.edit ? tr('knxControl') : tr('addKnx')}</h2></div>${remove}`
    const kind = f.power
      ? select(
          tr('powerType'),
          'draft.kind',
          { none: tr('directPower'), ha: tr('haPower'), knx: tr('knxRelay') },
          f.kind,
        )
      : ''
    let body
    if (f.kind === 'none')
      body = note(tr('directHelp'))
    else if (f.kind === 'ha') body = haSource()
    else
      body =
        tabRow +
        (f.tab === 'ets'
          ? f.choose
            ? picker()
            : review(findGA(f.address))
          : f.tab === 'manual'
            ? manual()
            : listener())
    $('.settings').innerHTML =
      `<div class="block stack sourceForm">${kind}${body}<small class="draftError" role="alert">${esc(f.error)}</small></div>`
    if ($('.feedbackOptions')) {
      $('.feedbackOptions').hidden = !f.brightness_state
      initFeedbackPicker()
    }
    resolveManual()
    if (waiting()) listen()
    else stopListen()
    $('.issue').hidden = true
    const ready =
      f.kind !== 'knx' ||
      f.tab === 'manual' ||
      (f.tab === 'ets' && !f.choose) ||
      (f.tab === 'listen' && f.capture && f.capture !== 'unmapped')
    $('footer').innerHTML =
      `<div class="line">${action('ets-close', tr('cancel'))}${ready ? primary('ets-confirm', tr('confirm')) : ''}</div>`
  }
  function changeDraft(key, value) {
    const f = flow
    f.error = ''
    if (key === 'chooseEntity') {
      f.custom = value === 'custom'
      if (!f.custom) f.entity = value
    } else {
      f[key] = value
      if (key === 'feedback') f.feedbackEdited = !f.otherFeedback
      if (key === 'kind' && value === 'knx' && !f.address) f.choose = true
      if (f.tab !== 'manual' && key === 'enableDim' && !value && !f.state) {
        f.feedback = false
      }
      if (f.tab !== 'manual' && value && (key === 'enableDim' || key === 'feedback')) {
        const group = findGA(f.address)
        if (key === 'enableDim') f.dim = group?.dim || ''
        if (key === 'feedback') f.state = group?.state || ''
        if (f.feedback && f.enableDim) f.brightness_state = group?.brightness_state || ''
      }
    }
    showSource()
  }
  function closeSource() {
    flow = null
    addMenu = false
    render()
  }
  function applySource() {
    const f = flow
    if (f.kind === 'knx') {
      const g = findGA(f.address)
      if (g && usedBy(g)) throw Error(usedBy(g))
      if (g?.unlinked && f.tab !== 'manual') throw Error(tr('missingActuator'))
    }
    if (f.power) {
      if (f.kind === 'none') setField('power', [])
      else {
        const next =
          f.kind === 'ha'
            ? { entity: f.entity, keep_on: f.keep_on }
            : { switch: f.address, ...(f.state ? { state: f.state } : {}), keep_on: f.keep_on }
        if (!m.power.length) setField('power', [next])
        else for (const key of ['switch', 'state', 'entity', 'keep_on']) setField('power.0.' + key, next[key])
      }
    } else if (f.kind === 'event') {
      writeControl(f, f.control, ['name', 'entity', 'event', 'action', 'hold'])
    } else {
      const c = { name: f.name.trim() || tr('knxButton'), address: f.address, action: f.action }
      if (f.enableDim) c.dim = f.dim
      writeControl(f, c, ['name', 'address', 'action', 'dim'])
      if (f.feedback || f.feedbackEdited) {
        const level = f.feedback && (f.enableDim || f.tab === 'manual') && f.brightness_state
        if (f.feedback && !f.state && !level) throw Error(tr('feedbackRequired'))
        setField('knx.state', (f.feedback && f.state) || undefined)
        setField('knx.brightness_state', level || undefined)
        setField('knx.brightness_feedback', level && f.brightness_feedback === 'always' ? 'always' : undefined)
      }
    }
    parse(String(doc))
    commit()
    closeSource()
  }
  function draftClick(a) {
    const f = flow
    if (a === 'close') return closeSource()
    if (a === 'more') {
      f.limit += 50
      $('.matches').innerHTML = projectList()
      return
    }
    if (a.startsWith('bind-') && heard) {
      const key = a.slice(5)
      f[key] = heard.ga
      if (key === 'dim') f.enableDim = true
      f.tab = 'manual'
      f.capture = null
      f.error = ''
      showSource()
      return
    }
    if (a === 'delete') {
      if (!f.power && f.edit) removeCommand(f.n)
      return closeSource()
    }
    if (a === 'confirm') {
      try {
        return applySource()
      } catch (err) {
        sync()
        f.error = err.message
        $('.draftError').textContent = f.error
        return
      }
    }
    f.error = ''
    if (a.startsWith('tab-')) {
      const tab = a.slice(4)
      if (tab === f.tab) return
      if (f.tab !== 'manual' && tab === 'manual' && !f.enableDim) f.brightness_state = ''
      f.tab = tab
      f.query = ''
      f.capture = null
      if (tab === 'ets') f.choose = true
    } else if (a === 'change') {
      f.choose = true
      f.query = ''
    } else if (a.startsWith('pick-')) selectGroup(flow, byId(a.slice(5)), m)
    else if (a === 'details') f.advanced = !f.advanced
    else if (a === 'repeat') f.capture = null

    showSource()
  }
  function removeCommand(n) {
    doc.deleteIn(['controls', n])
    commit()
  }
  function writeControl(f, control, keys) {
    if (!f.edit) {
      doc.get('controls').flow = false
      doc.addIn(['controls'], control)
      return
    }
    for (const key of keys) setField(['controls', f.n, key], control[key])
  }
  function testControls() {
    const rows = m.controls
      .map((c, n) => {
        const label = esc(c.name)
        const test = c.entity ? signalName(c.event) : tr('press')
        const pressButton = btn(
          'press-' + n,
          esc(test),
          'test soft',
          'aria-label="' + label + ' · ' + esc(test) + '"',
        )
        const dimButton = (type, icon, txt) =>
          btn(type + '-' + n, i(icon), 'touch soft step', 'aria-label="' + txt + ' · ' + label + '"')
        return `<div class="stack unit">
   <div class="line">${controlIcon(c)}<strong class="grow">${label}</strong><small>${esc(actions[c.action])}</small></div>
   <div class="line">${pressButton}${supportsDim(c) ? dimButton('dimDown', 'minus', tr('decrease')) + dimButton('dimUp', 'plus', tr('increase')) : ''}</div>
  </div>`
      })
      .join('')
    return rows
      ? `<div class="block stack commandTests"><h3>${tr('testControls')}</h3>${rows}
 ${m.controls.some(supportsDim) ? `<small>${tr('holdHint')}</small>` : ''}</div>`
      : ''
  }
  function yamlStatus() {
    $('.filename').textContent = s.id + '.yaml'
    const el = $('.validation')
    if (el)
      el.textContent = warning
        ? tr('previewLast')
        : m.power.length > 1
          ? tr('validPaused')
          : tr('validUpdated')
  }
  function plot() {
    const host = $('.plot')
    if (host) host.innerHTML = curvePlot(m, s, color, tr('curveLabel') + ' · ' + summary())
  }
  function preview() {
    if (!m) {
      $('aside').innerHTML = ''
      return
    }
    if (m.power.length > 1) {
      $('aside').innerHTML =
        `<ha-card class="pane"><div class="heading"><h2>${tr('paused')}</h2></div><div class="block stack" role="status"><strong>` +
        tr('supplies', { count: m.power.length }) +
        `</strong><span>${tr('multiplePowerHelp')}</span>` +
        m.power
          .map(
            (p) =>
              '<div class="line"><span class="bubble">' +
              i('plug') +
              '</span><span class="grow">' +
              esc(powerTitle(p)) +
              '<small>' +
              (p.keep_on ? tr('staysOn') : tr('followsLight')) +
              '</small></span></div>',
          )
          .join('') +
        '</div></ha-card>'
      plot()
      return
    }
    const p = singleSupply()
    $('aside').innerHTML = `<ha-card class="pane">
 <div class="heading"><h2>${tr('preview')}</h2><span class="sim">${tr('simulation')}</span></div>
 ${scene(m.lights.length > 1)}
 <div class="preview">
 <div class="line"><div class="grow"><h2>${esc(m.name)}</h2><small id="slstatus"></small></div>${btn('power', i('power'), 'power', 'aria-label="' + tr('toggleLight') + '"')}</div>
 ${range(tr('brightness'), 'level', s.level, 100, 1)}
 <div class="stack" id="slread"></div>
 ${p ? '<div class="hr">' + sw(p.entity ? esc(powerTitle(p)) : tr('powerRelay'), 'supply', s.supply, p.entity ? esc(p.entity) : esc(findGA(p.switch)?.label || 'KNX · ' + p.switch)) + '</div>' : ''}
 </div>
 ${testControls()}
 <div class="log" aria-live="polite"></div></ha-card>`
    update()
  }
  function update() {
    if (m.power.length <= 1) updatePreview(root, m, s, devices, dot, hold || sliding, tr)
    plot()
  }
  function render() {
    if (!waiting()) stopListen()
    nav()
    $('.columns').classList.toggle('single', newFile)
    if (newFile) {
      blank()
      return
    }
    sync()
    if (warning) code = true
    if (flow) showSource()
    else {
      editor()
      issue()
    }
    preview()
  }
  function toggle(target, label) {
    const restored = target && !s.supply
    if (target) {
      if (!s.on && m.brightness?.restore === false) s.level = 100
      s.supply = true
    } else if (singleSupply()?.keep_on === false) s.supply = false
    s.on = target
    log(
      label +
        ' → ' +
        (restored ? tr('restored') + ' ' : '') +
        (target ? tr('lightAt', { level: s.level }) : tr('turnedOff')),
    )
    update()
  }
  function press(which) {
    const n = Number(which.split('-')[1]),
      c = m.controls[n]
    const target = { toggle: !s.on, on: true, off: false, on_off: !s.on }[c.action]
    const signal = c.entity ? c.event : c.address + (c.action === 'on_off' ? ' · ' + Number(target) : '')
    toggle(target, c.name + ' · ' + signal)
  }
  function addLamp(id) {
    const fail = (msg) => {
      $('.addError').textContent = msg
    }
    if (!isLight(id)) return fail(tr('useLight'))
    if (m.lights.includes(id)) return fail(tr('duplicateLight'))
    if (m.power.some((x) => x.entity === id)) return fail(tr('alreadyPower'))
    doc.addIn(['lights'], id)
    adding = false
    expanded.add('curve')
    commit()
    render()
  }
  function change(el) {
    const key = el.dataset.key
    let v = el.type === 'checkbox' ? el.checked : el.value.trim()
    if (key === 'file') return switchFile(Number(v))
    if (key === 'first') return
    if (key === 'knx.brightness_feedback') return setFeedbackMode(v)
    if (key.startsWith('draft.')) return changeDraft(key.slice(6), v)
    if (key === 'supply') {
      s.supply = v
      s.on = false
      log(
        powerTitle(singleSupply()) +
          ' → ' +
          (v ? tr('restoredOff') : tr('powerCut')),
      )
      update()
      return
    }
    if (key === 'newLamp') {
      if (v === 'custom' || !v) {
        $('.customLamp').hidden = !v
        if (v) $('[data-key="newId"]').focus()
      } else addLamp(v)
      return
    }
    if (key === 'newControl') {
      if (!v) return
      if (v === 'knx') editSource(m.controls.length)
      else flow = eventDraft(m.controls.length, null, v, tr)
      return render()
    }
    if (flow?.kind === 'event') {
      if (key.startsWith('choose.')) {
        flow.custom = v === 'custom'
        changeEvent(flow, 'entity', flow.custom ? '' : v)
      } else {
        changeEvent(flow, key.replace('controls.' + flow.n + '.', ''), v)
      }
      return showSource()
    }
    if (key.startsWith('lights.')) {
      const index = Number(key.split('.')[1])
      setField(['brightness', 'offsets', m.lights[index]], undefined)
      setField(key, v)
    } else {
      if (key === 'brightness.travel_seconds') v = Number(v)
      if (!v && ['power.0.state', 'knx.brightness_state'].includes(key)) v = undefined
      setField(key, v)
    }
    commit()
    render()
  }
  function dimStep(dir) {
    if (!s.supply || !s.on) {
      s.supply = true
      s.on = true
      s.level = 1
    } else s.level = Math.max(1, Math.min(100, s.level + dir))
    update()
  }
  let heldControl = null, sliding = false
  function stop() {
    if (!hold) return
    clearInterval(timer)
    hold = false
    const c = heldControl
    heldControl = null
    log(c.name + ' · ' + (c.hold?.stop || c.dim) + ' · ' + tr('stopAt', { level: s.level }))
    update()
  }
  function start(button) {
    stop()
    const [act, num] = button.dataset.a.split('-')
    const direction = act === 'dimUp' ? 1 : -1,
      n = Number(num),
      c = m.controls[n]
    hold = true
    heldControl = c
    dimStep(direction * 4)
    timer = setInterval(
      () => {
        dimStep(direction)
        if ((s.level === 100 && direction > 0) || (s.level === 1 && direction < 0)) stop()
      },
      (m.brightness?.travel_seconds || 4) * 10,
    )
  }
  root.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('button.touch')
    if (!b || e.button !== 0) return
    b.setPointerCapture(e.pointerId)
    start(b)
  })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(event, stop)
  window.addEventListener('blur', stop, { signal })
  root.addEventListener('keydown', (e) => {
    const b = e.target.closest('.touch')
    if (b && ['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      if (!e.repeat) start(b)
    }
  })
  root.addEventListener('keyup', stop)
  root.addEventListener('input', (e) => {
    const el = e.target,
      k = el.dataset.range
    if (newFile) {
      $('.issue').hidden = true
      if (el.dataset.draft === 'label' || el.matches('textarea')) previewFileId()
      return
    }
    if (flow?.kind === 'event' && el.matches('input:not([type])')) {
      const field = el.dataset.key.replace('controls.' + flow.n + '.', '')
      changeEvent(flow, field, el.value.trim())
      $('.draftError').textContent = ''
      return
    }
    if (el.dataset.draft && flow) {
      const key = el.dataset.draft
      flow[key] = el.value.trim()
      flow.error = ''
      $('.draftError').textContent = ''
      if (key === 'query') {
        flow.limit = 50
        $('.matches').innerHTML = projectList()
      }
      else if (key === 'address') resolveManual()
      else if (key === 'brightness_state' && $('.feedbackOptions')) $('.feedbackOptions').hidden = !flow[key]
      return
    }
    if (el.matches('textarea')) {
      notice = ''
      s.txt = el.value
      const p = powerID(m?.power || [])
      sync()
      if (!warning && p !== powerID(m.power)) s.supply = true
      preview()
      yamlStatus()
      issue()
      return
    }
    if (el.dataset.key === 'newId') {
      $('.addError').textContent = ''
      return
    }
    if (el.matches('input:not([type])')) {
      notice = ''
      const key = el.dataset.key,
        v = el.value.trim()
      setField(key, !v && ['power.0.state', 'knx.brightness_state'].includes(key) ? undefined : v)
      commit()
      el.setAttribute('aria-invalid', String(!!warning))
      for (const x of all(
        '.settings select,.settings button,.settings input[type=checkbox],.settings input[type=range],.settings input:not([type])',
      ))
        if (x !== el) x.disabled = !!warning
      preview()
      issue()
      return
    }
    if (!k) return
    const v = Number(el.value)
    el.style.setProperty('--p', ((v - Number(el.min)) * 100) / (Number(el.max) - Number(el.min)) + '%')
    if (k === 'level') {
      sliding = true
      s.on = true
      s.level = v
      s.supply = true
    } else {
      const n = Number(k.slice(5))
      setField(['brightness', 'offsets', m.lights[n]], v || undefined)
      commit()
      $('[data-val=' + k + ']').textContent = signed(v)
      $('[data-a=fold-curve] small').textContent = summary()
      issue()
    }
    update()
  })
  root.addEventListener('change', (e) => {
    const el = e.target
    if (el.dataset.range === 'level') {
      sliding = false
      log(tr('levelAt', { level: s.level }))
      update()
    }
    if (el.matches('select,input[type=checkbox]')) change(el)
    if (el.matches('input:not([type])') && !warning) {
      el.value = el.value.trim()
      if (flow?.kind === 'event' && el.dataset.key.endsWith('.entity')) showSource()
    }
  })
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]')
    if (!b || b.disabled) return
    const a = b.dataset.a
    if (a === 'new') return switchFile(room, true)
    if (a === 'reload') return reload()
    if (a === 'import') {
      const importing = $('.paste').hidden
      $('.paste').hidden = !importing
      $('.startFields').hidden = importing
      previewFileId()
      b.outerHTML = importing
        ? action('import', tr('visual'), 'form-select')
        : action('import', tr('pasteYaml'), 'code-tags')
      $('.issue').hidden = true
      return
    }
    if (a === 'create') return create()
    if (a === 'back') {
      newFile = false
      render()
      return
    }
    if (a === 'save' || a === 'delete') return save(a === 'delete')
    if (a.startsWith('ets-')) return draftClick(a.slice(4))
    if (a === 'supplyEdit' || a === 'suggestPower') {
      editSource('power')
      if (a === 'suggestPower') {
        flow.kind = 'knx'
        selectGroup(flow, suggestedRelay(), m)
      }
      render()
      return
    }
    if (a === 'copy') {
      const text = s.txt
      const fallback = () => {
        const t = $('textarea')
        if (!t) return false
        t.focus()
        t.select()
        try {
          return document.execCommand('copy')
        } catch {
          return false
        }
      }
      let ok = false
      try {
        await navigator.clipboard.writeText(text)
        ok = true
      } catch {
        ok = fallback()
      }
      if (b.isConnected) b.textContent = ok ? tr('copied') : tr('selected')
      return
    }
    if (a.startsWith('press-')) return press(a)
    if (a === 'power') return toggle(!s.on, tr('fromApp'))
    if (a.startsWith('dim')) return
    notice = ''
    if (['mode', 'cancel'].includes(a)) {
      flow = null
      addMenu = false
    }
    if (a === 'addControl') {
      addMenu = !addMenu
    } else if (a.startsWith('edit-')) {
      const n = Number(a.slice(5))
      if (m.controls[n].entity) flow = eventDraft(n, m.controls[n], '', tr)
      else editSource(n)
    } else if (a === 'mode') {
      code = !code
      adding = false
    } else if (a === 'cancel') {
      discardDraft(rooms, room)
      if (room >= rooms.length) room = 0
      newFile = !rooms.length
      s = null
      adding = false
    } else if (a === 'lamp') {
      adding = !adding
    } else if (a === 'customAdd') {
      addLamp($('[data-key=newId]').value.trim())
      return
    } else if (a.startsWith('remove-') && m.lights.length > 1) {
      const n = Number(a.slice(7))
      setField(['brightness', 'offsets', m.lights[n]], undefined)
      if (m.lights.length === 2) setField('brightness.offsets', undefined)
      setField(['lights', n], undefined)
      commit()
    } else if (a.startsWith('fold-')) {
      const k = a.slice(5)
      if (expanded.has(k)) {
        expanded.delete(k)
      } else expanded.add(k)
    }
    render()
  })
  function translateLayout() {
    root.lang = panel.language
    $('[data-a="new"]').setAttribute('label', tr('newPoint'))
    $('[data-a="reload"]').setAttribute('label', tr('reload'))
    $('.columns > ha-card').setAttribute('aria-label', tr('configurePoint'))
    $('aside').setAttribute('aria-label', tr('interactive'))
  }
  panel.changeLanguage = () => {
    tr = translator(panel.language)
    actions = actionLabels(tr)
    translateLayout()
    showWarning()
    if (!rooms.length && !newFile) return
    notice = ''
    if (flow) flow.error = ''
    if (!newFile) {
      render()
      return
    }
    // A new fixture has no YAML document yet. Keep the form and pasted text.
    const fields = '.settings input, .settings select, .settings textarea'
    const values = Array.from(all(fields), (el) => el.value)
    const importing = !$('.paste').hidden
    const advanced = $('.fileOptions').open
    render()
    all(fields).forEach((el, n) => { el.value = values[n] })
    if (importing) $('[data-a="import"]').click()
    $('.fileOptions').open = advanced
    previewFileId()
  }
  translateLayout()
  nav()
  reload()
  return () => {
    controller.abort()
    stopListen()
    clearInterval(timer)
  }
}
