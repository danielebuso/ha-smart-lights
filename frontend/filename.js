import { english } from './i18n.js'

// Home Assistant uses the file stem as the persistent identity of the point.
export function fileId(name, override, taken, tr = english) {
  const manual = override.trim()
  if (manual) {
    const id = manual.replace(/\.yaml$/i, '')
    if (!/^[a-z0-9][a-z0-9_]{0,62}$/.test(id))
      throw Error(tr('filenameFormat'))
    if (taken.has(id)) throw Error(tr('fileExists', { file: id + '.yaml' }))
    return id
  }

  const base =
    name
      .normalize('NFKD')
      .toLowerCase()
      .replace(/\p{M}/gu, '')
      .replace(/[^a-z0-9]+/g, '_')
      .slice(0, 63)
      .replace(/^_+|_+$/g, '') || tr('fallbackId')
  let id = base
  for (let n = 2; taken.has(id); n++) {
    const suffix = '_' + n
    id = base.slice(0, 63 - suffix.length).replace(/_+$/, '') + suffix
  }
  return id
}
