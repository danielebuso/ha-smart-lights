export const esc = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export const inp = (name, key, v) =>
  `<label class="field grow"><span>${name}</span><input autocomplete="off" spellcheck="false" data-key="${key}" value="${esc(v)}"></label>`
export function select(name, key, opts, v) {
  return `<label class="field grow"><span>${name}</span><select class="cursor-interaction" data-key="${key}">${Object.entries(
    opts,
  )
    .map(([k, l]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`)
    .join('')}</select></label>`
}
export const sw = (name, key, v, help = '') =>
  `<label class="switchRow cursor-interaction"><span>${name}${help ? '<small>' + help + '</small>' : ''}</span><input class="cursor-interaction" type="checkbox" role="switch" data-key="${key}" ${v ? 'checked' : ''}></label>`
export const btn = (a, t, cl = '', attrs = '') =>
  `<button type="button" class="cursor-interaction ${cl}" data-a="${a}" ${attrs}>${t}</button>`
