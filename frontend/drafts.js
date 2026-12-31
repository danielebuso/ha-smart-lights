import { parse } from './model.js'

export function pointName(text, fallback) {
  try {
    return parse(text).model.name.trim()
  } catch {
    // Invalid files must still be selectable for repair.
    return fallback
  }
}

export function savedDraft(id, { text, revision }) {
  return {
    id,
    name: pointName(text, id + '.yaml'),
    revision,
    saved: text,
    txt: text,
    good: '',
    logs: [],
    supply: true,
    on: true,
    level: 65,
  }
}

export function discardDraft(rooms, index) {
  const draft = rooms[index]
  if (!draft.revision) rooms.splice(index, 1)
  else rooms[index] = savedDraft(draft.id, { text: draft.saved, revision: draft.revision })
}

export function updateField(doc, key, value) {
  const path = Array.isArray(key) ? key : key.split('.').map((k) => (/^\d+$/.test(k) ? Number(k) : k))
  if (value !== undefined) {
    doc.setIn(path, value)
    return
  }
  if (!doc.hasIn(path)) return
  doc.deleteIn(path)
  for (let n = path.length - 1; n > 0; n--) {
    const parent = path.slice(0, n)
    if (doc.getIn(parent)?.items?.length === 0) doc.deleteIn(parent)
  }
}
