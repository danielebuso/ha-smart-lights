import { english } from './i18n.js'

// Read-only index of xknxproject data. Never invent adjacent group addresses.
const ga = /^(?:0|[1-9]\d?)\/[0-7]\/(?:0|[1-9]\d{0,2})$/
const roles = ['address', 'dim', 'state', 'brightness_state']
const normal = (s) =>
  s
    .toLowerCase()
    .replace(/[-_. ]+/g, ' ')
    .trim()
function typeOf(group) {
  const t = group.dpt
  return typeof t === 'string' ? t : t?.main ? t.main + '.' + String(t.sub ?? 0).padStart(3, '0') : ''
}
function stem(value) {
  return normal(value)
    .replace(
      /\b(dim fb|dim state|brightness state|brightness status|dimming|status|feedback|switch|state|on off|sw|fb|dim)$/,
      '',
    )
    .trim()
}
function flag(object, name) {
  const flags = object.flags
  return Array.isArray(flags) ? flags.includes(name) : !!flags?.[name]
}
function objectID(obj) {
  const part = obj.text?.match(/\[([IO]\d+)\]/i)?.[1] || obj.name?.match(/^(\w+\[\d+\])/i)?.[1] || obj.channel
  return part ? [obj.device_address, part].join(' · ') : null
}
function unique(items) {
  return items.length === 1 ? items[0] : undefined
}
const feedbackName = /\b(FB|status|feedback|state)$/i
const supplyName = /\b(alimentazione|power|supply)\b/i

function addIndex(index, key, value) {
  if (!index.has(key)) index.set(key, [])
  index.get(key).push(value)
}

export function indexProject(data) {
  const objects = data?.communication_objects || {},
    devices = data?.devices || {}
  const groups = Object.values(data?.group_addresses || {})
    .filter((g) => ga.test(g.address))
    .map((g) => {
      const all = (g.communication_object_ids || []).map((id) => objects[id]).filter(Boolean)
      const tx = all.filter((o) => flag(o, 'transmit'))
      const rx = all.filter((o) => flag(o, 'write') && !flag(o, 'transmit'))
      const keys = all.map(objectID).filter(Boolean)
      return {
        ...g,
        name: g.name || g.address,
        dpt: typeOf(g),
        tx,
        rx,
        keys,
        stem: stem(g.name || g.address),
        all,
      }
    })
  const switches = groups.filter((g) => g.dpt.startsWith('1.') || (!g.dpt && /\bSW$/i.test(g.name)))
  const byChannel = new Map()
  const byAddress = new Map()
  for (const group of groups) {
    byAddress.set(group.address, group)
    for (const key of group.keys) addIndex(byChannel, key, group)
  }
  const result = []
  for (const sw of switches) {
    if (feedbackName.test(sw.name)) continue
    const inputs = sw.tx.filter((o) => !/\[O\d+\]/i.test(o.text) && !/^oIDO/i.test(o.name))
    const output = unique(sw.rx)
    const unlinked = sw.all.length === 0
    if (!inputs.length && !output && !unlinked) continue
    if (!inputs.length && !/\b(SW|switch|on.off)$/i.test(sw.name) && !sw.rx.length) continue
    const related = new Set(sw.keys.flatMap((key) => byChannel.get(key)))
    for (const input of inputs) {
      for (const address of input.group_address_links || []) {
        const linked = byAddress.get(address)
        if (linked) related.add(linked)
      }
    }
    const same = [...related].filter((g) => g !== sw && g.stem === sw.stem)
    // An input may also listen to central commands. A link alone proves no role.
    const feedback = same.filter((g) => feedbackName.test(g.name))
    const state = unique(feedback.filter((g) => g.dpt.startsWith('1.')))
    const dim = unique(same.filter((g) => g.dpt === '3.007'))
    const brightness = dim && unique(feedback.filter((g) => g.dpt === '5.001'))
    const label = sw.name.replace(/\s+(sw|switch|on.off)$/i, '')
    const group = {
      id: sw.address,
      address: sw.address,
      label,
      unlinked,
      receivers: sw.rx.length,
      meta: { address: sw, state, dim, brightness_state: brightness },
    }
    if (inputs.length) group.inputs = inputs.map((o) => objectID(o) || o.device_address)
    if (output) {
      group.device = devices[output.device_address]?.name
      group.channel = objectID(output) || output.device_address
      group.output = group.channel.split(' · ').at(-1)
    }
    for (const key of roles) if (group.meta[key]) group[key] = group.meta[key].address
    result.push(group)
  }
  const supplies = new Map()
  for (const g of result) {
    if (g.output && !g.inputs && supplyName.test(g.label)) {
      addIndex(supplies, normal(g.label.replace(supplyName, '')), g)
    }
  }
  for (const g of result) {
    if (!g.inputs || g.receivers) continue
    const candidate = unique(supplies.get(normal(g.label)) || [])
    if (candidate) g.suggestion = candidate.id
  }
  return result
}
export function projectIndex(data) {
  const project = indexProject(data)
  const addresses = new Map(project.map((group) => [group.address, group]))
  const rolesByAddress = new Map()
  for (const group of project) {
    for (const role of roles) {
      const address = group[role]
      if (!address) continue
      // An ambiguous return address must not silently pick the first group.
      if (rolesByAddress.has(address)) rolesByAddress.set(address, undefined)
      else rolesByAddress.set(address, { group, role, name: group.meta[role].name })
    }
  }
  const findGA = (address) => addresses.get(address)
  const lookup = (address) => rolesByAddress.get(address)
  return {
    title: data?.info?.name,
    byId: findGA,
    findGA,
    lookup,
    dpt: (g, k) => g.meta[k]?.dpt || '–',
    candidates: (power) => project.filter((g) => (power ? g.output || g.unlinked : g.inputs)),
  }
}
export function match(g, search) {
  if (!search.trim()) return true
  const fields = [g.label, g.device, g.channel, ...(g.inputs || [])]
  for (const v of Object.values(g.meta)) if (v) fields.push(v.address, v.name, v.dpt)
  const words = fields.join(' ').toLowerCase()
  return search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((word) => words.includes(word))
}
export const inputCount = (g, tr = english) =>
  g.inputs?.length === 1 ? tr('oneButton') : tr('buttons', { count: g.inputs?.length })
export const outputName = (g, tr = english) => (g.device || tr('actuator')) + ' · ' + g.output
