import { esc, inp, select, sw } from './fields.js'

export function eventDraft(n, control, type, tr) {
  const draft = control
    ? { ...control }
    : {
        name: (type === 'zigbee' ? 'Zigbee' : 'HA') + ' · ' + tr('buttonNumber', { number: n + 1 }),
        entity: '',
        event: '',
        action: 'toggle',
      }
  if (control?.hold) draft.hold = { ...control.hold }
  return { kind: 'event', n, edit: !!control, control: draft, error: '', custom: false }
}

export function changeEvent(f, key, value) {
  const c = f.control
  f.error = ''
  if (key === 'useDim') {
    if (value) c.hold = { up: '', down: '', stop: '' }
    else delete c.hold
  } else if (key === 'entity') {
    if (c.entity !== value) {
      c.entity = value
      c.event = ''
      delete c.hold
    }
  } else if (key.startsWith('hold.')) {
    c.hold[key.slice(5)] = value
  } else c[key] = value
}

export function eventFields(f, buttons, states, tr) {
  const c = f.control
  const prefix = 'controls.' + f.n + '.'
  const manual = f.custom || (c.entity && !(c.entity in buttons))
  const options = { '': tr('chooseEntity'), ...buttons, custom: tr('enterEntity') }
  const entity = select(
    tr('eventEntity'),
    'choose.' + prefix + 'entity',
    options,
    manual ? 'custom' : c.entity,
  )
  const reported = states[c.entity]?.attributes?.event_types
  const types = Array.isArray(reported) ? reported : []
  const signals = Object.fromEntries(types.map((type) => [type, type]))
  function signal(label, key, value) {
    if (!types.length) return inp(tr(label), prefix + key, value)
    const choices = { '': tr('select'), ...signals }
    if (value) choices[value] = value
    return select(tr(label), prefix + key, choices, value)
  }
  return (
    inp(tr('controlName'), prefix + 'name', c.name) +
    entity +
    (manual ? inp(tr('entityId'), prefix + 'entity', c.entity) : '') +
    signal('buttonEvent', 'event', c.event) +
    select(
      tr('action'),
      prefix + 'action',
      { toggle: tr('toggle'), on: tr('on'), off: tr('off') },
      c.action,
    ) +
    sw(tr('dimButton'), 'useDim', !!c.hold) +
    (c.hold
      ? signal('increase', 'hold.up', c.hold.up) +
        signal('decrease', 'hold.down', c.hold.down) +
        signal('release', 'hold.stop', c.hold.stop)
      : '') +
    '<small>' +
    esc(tr('eventHelp')) +
    '</small>'
  )
}
