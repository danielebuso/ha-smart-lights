import { parseDocument } from 'yaml'
import { english } from './i18n.js'

export const actionLabels = (tr) => ({ toggle: tr('toggle'), on_off: tr('follow'), on: tr('on'), off: tr('off') })
const assert = (ok, msg) => {
  if (!ok) throw Error(msg)
}
function validAddress(str) {
  if (typeof str !== 'string' || !/^\d{1,2}\/\d{1,2}\/\d{1,3}$/.test(str)) return false
  const [a, b, c] = str.split('/').map(Number)
  return str === [a, b, c].join('/') && a <= 31 && b <= 7 && c <= 255 && a + b + c > 0
}
export const isLight = (x) => typeof x === 'string' && /^light\.[a-z0-9_]+$/.test(x)
export function parse(txt, tr = english) {
  function keys(obj, path, fields) {
    assert(obj && typeof obj === 'object' && !Array.isArray(obj), tr('invalidBlock', { path }))
    for (const k of Object.keys(obj)) assert(fields.includes(k), tr('unknownField', { path, key: k }))
  }

  assert(
    typeof txt === 'string' && new Blob([txt]).size <= 32768,
    tr('tooLarge'),
  )
  const doc = parseDocument(txt, { schema: 'core', strict: true })
  const problem = doc.errors[0] || doc.warnings[0]
  if (problem)
    throw Error(
      problem.linePos?.[0] ? tr('yamlLine', { line: problem.linePos[0].line }) : tr('yamlError'),
    )
  let model
  try {
    model = doc.toJS({ maxAliasCount: 0 })
  } catch {
    throw Error(tr('noAliases'))
  }
  keys(model, tr('configBlock'), ['name', 'enabled', 'lights', 'knx', 'controls', 'brightness', 'power'])
  assert(!('enabled' in model) || typeof model.enabled === 'boolean', tr('enabledBoolean'))
  const { name, lights, knx = {}, controls, brightness, power = [] } = model
  assert(
    typeof name === 'string' && name.trim() && [...name].length <= 48,
    tr('nameLength'),
  )
  assert(Array.isArray(lights) && lights.length >= 1, tr('chooseBulbs'))
  assert(lights.every(isLight), tr('lightFormat'))
  assert(new Set(lights).size === lights.length, tr('repeatedBulb'))
  keys(knx, 'knx', ['state', 'brightness_state', 'brightness_feedback'])
  if ('brightness_feedback' in knx) {
    assert(knx.brightness_state, tr('feedbackAddress'))
    assert(
      ['final', 'always'].includes(knx.brightness_feedback),
      tr('feedbackMode'),
    )
  }
  const used = new Set()
  function address(v, key) {
    assert(validAddress(v), tr('invalidAddress', { key }))
    const id = v.split('/').map(Number).join('/')
    assert(!used.has(id), tr('addressUsed') + ' · ' + v)
    used.add(id)
  }
  assert(Array.isArray(controls), tr('controlsList'))
  const events = new Map()
  const actions = actionLabels(tr)
  for (const [index, c] of controls.entries()) {
    const label = tr('controlIndex', { index: index + 1 })
    keys(
      c,
      label,
      c?.entity !== undefined
        ? ['name', 'entity', 'event', 'action', 'hold']
        : ['name', 'address', 'action', 'dim'],
    )
    assert(
      typeof c.name === 'string' && c.name.trim() && [...c.name].length <= 48,
      label + ' · ' + tr('nameLength'),
    )
    assert(typeof c.action === 'string' && Object.hasOwn(actions, c.action), label + ' · ' + tr('badAction'))
    if ('entity' in c) {
      assert(c.action !== 'on_off', label + ' · ' + tr('actionHelp'))
      assert(
        typeof c.entity === 'string' && /^event\.[a-z0-9_]+$/.test(c.entity),
        label + ' · ' + tr('eventFormat'),
      )
      function bind(signal) {
        assert(
          typeof signal === 'string' && /^[\w.-]+$/.test(signal),
          label + ' · ' + tr('eventRequired'),
        )
        const key = c.entity + ' · ' + signal
        assert(!events.has(key), tr('eventAssigned', { event: key, name: events.get(key) }))
        events.set(key, c.name)
      }
      bind(c.event)
      if ('hold' in c) {
        keys(c.hold, label + ' · dimming', ['up', 'down', 'stop'])
        for (const k of ['up', 'down', 'stop']) bind(c.hold[k])
      }
    } else {
      address(c.address, label + ' · ' + tr('address'))
      if ('dim' in c) address(c.dim, label + ' · dimming')
    }
  }
  for (const k of ['state', 'brightness_state']) if (k in knx) address(knx[k], 'knx.' + k)
  if ('brightness' in model) {
    keys(brightness, 'brightness', ['restore', 'offsets', 'travel_seconds'])
    if ('restore' in brightness)
      assert(typeof brightness.restore === 'boolean', tr('restoreBoolean'))
    if ('offsets' in brightness) {
      keys(brightness.offsets, 'brightness.offsets', lights)
      for (const v of Object.values(brightness.offsets))
        assert(Number.isInteger(v) && Math.abs(v) <= 100, tr('offsetRange'))
    }
    if ('travel_seconds' in brightness)
      assert(
        Number.isInteger(brightness.travel_seconds) &&
          brightness.travel_seconds >= 1 &&
          brightness.travel_seconds <= 12,
        tr('durationRange'),
      )
  }
  assert(
    Array.isArray(power),
    tr('powerList'),
  )
  assert(!model.enabled || power.length <= 1, tr('onePower'))
  const supplyIds = new Set()
  for (const [index, entry] of power.entries()) {
    const label = tr('powerIndex', { index: index + 1 })
    keys(entry, label, ['switch', 'state', 'entity', 'keep_on'])
    if ('entity' in entry) {
      assert(
        !('switch' in entry || 'state' in entry),
        label + ' · ' + tr('chooseSupply'),
      )
      assert(
        typeof entry.entity === 'string' && /^(switch|light)\.[a-z0-9_]+$/.test(entry.entity),
        label + ' · ' + tr('supplyFormat'),
      )
      assert(!lights.includes(entry.entity), tr('selfPower'))
      assert(!supplyIds.has(entry.entity), tr('duplicatePower') + ' · ' + entry.entity)
      supplyIds.add(entry.entity)
    } else {
      address(entry.switch, label + ' · ' + tr('command'))
      if ('state' in entry) address(entry.state, label + ' · ' + tr('state'))
    }
    assert(typeof entry.keep_on === 'boolean', label + ' · ' + tr('keepBoolean'))
  }
  model.power = power
  return { doc, model }
}
export const offsets = (m) => m.lights.map((id) => m.brightness?.offsets?.[id] ?? 0)
// Tutte le luci partono spente e raggiungono il 100% a fine corsa.
export function levels(v, m) {
  const d = offsets(m),
    max = Math.max(...d),
    min = Math.min(...d)
  const base = Math.round((v * (100 + max - min)) / 100) - max
  return d.map((x) => Math.max(0, Math.min(100, base + x)))
}
