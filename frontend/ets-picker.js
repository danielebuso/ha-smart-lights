import { btn, esc } from './fields.js'
import { icon as i } from './art.js'
import { inputCount, match, outputName } from './ets.js'

export function sourceDraft(m, n, findGA) {
  const power = n === 'power'
  const entry = power ? m.power[0] : m.controls[n]
  const address = (power ? entry?.switch : entry?.address) || ''
  const group = findGA(address)
  const fb = m.knx || {}
  const fbOwner = m.controls.findIndex((c) => {
    const source = findGA(c.address)
    return fb.state
      ? source?.state === fb.state
      : fb.brightness_state && source?.brightness_state === fb.brightness_state
  })
  const owner = fbOwner >= 0 ? fbOwner : m.controls.findIndex((c) => c.address)
  const otherFeedback = !power && !!(fb.state || fb.brightness_state) && n !== owner
  const feedback = !power && !otherFeedback && !!(fb.state || fb.brightness_state)
  const matchesFeedback =
    !feedback ||
    (!group?.receivers &&
      (!fb.state || fb.state === group?.state) &&
      fb.brightness_state === (entry?.dim ? group?.brightness_state : undefined))
  const aligned =
    group &&
    !group.unlinked &&
    (power
      ? group.output && group.state === entry?.state
      : group.inputs && (!entry?.dim || entry.dim === group.dim) && matchesFeedback)
  return {
    power,
    n,
    edit: !!entry,
    kind: !power ? 'knx' : !entry ? 'none' : entry.entity ? 'ha' : 'knx',
    tab: !address || aligned ? 'ets' : 'manual',
    choose: !address,
    query: '',
    limit: 50,
    advanced: false,
    error: '',
    name: entry?.name || '',
    action: entry?.action || 'on_off',
    address,
    dim: entry?.dim || '',
    enableDim: !!entry?.dim,
    feedback,
    state: power ? entry?.state || '' : otherFeedback ? '' : fb.state || '',
    brightness_state: power || otherFeedback ? '' : fb.brightness_state || '',
    brightness_feedback: fb.brightness_feedback || 'final',
    otherFeedback,
    keep_on: entry?.keep_on ?? true,
    entity: entry?.entity || '',
    source: aligned ? group.id : '',
    capture: null,
  }
}

export function selectGroup(f, g, m) {
  const old = m.controls[f.n]
  f.feedbackEdited = false
  if (!f.power) {
    if (g.address === old?.address) {
      f.name = old.name
      f.action = old.action
      f.enableDim = !!old.dim && !!g.dim
      f.feedback =
        !f.otherFeedback &&
        !g.receivers &&
        !!(
          (g.state && m.knx?.state === g.state) ||
          (g.brightness_state && m.knx?.brightness_state === g.brightness_state)
        )
    } else {
      f.name = [...g.label].slice(0, 48).join('')
      f.action = 'on_off'
      f.enableDim = !!g.dim
      f.feedback = false
    }
    f.dim = g.dim || ''
    f.brightness_state = f.feedback ? m.knx.brightness_state || '' : g.brightness_state || ''
  }
  f.address = g.address
  f.state = g.state || ''
  if (!f.power && g.address === old?.address && f.feedback && !m.knx?.state) f.state = ''
  f.choose = false
  f.query = ''
  f.advanced = false
  f.error = ''
}

export function projectResults(f, candidates, usedBy, suggestion, tr) {
  const list = candidates.filter((g) => match(g, f.query))
  const cards = list
    .slice(0, f.limit)
    .map((g) => {
      const selected = f.address === g.address
      const lock = usedBy(g)
      const sub = g.unlinked
        ? tr('unlinked') + ' · ' + g.address
        : f.power
          ? outputName(g, tr) +
            (g.inputs
              ? ' · ' + tr('sharedControl')
              : g === suggestion
                ? ' · ' + tr('suggestedForFixture')
                : ' · ' + tr('dedicatedOutput'))
          : inputCount(g, tr) +
            (g.dim ? ' · ' + tr('switchingDimming') : ' · ' + tr('switchLight')) +
            (g.output ? ' · ' + tr('relayOutput', { output: g.output }) : '')
      const icon = f.power ? 'plug' : 'wall'
      return btn(
        'ets-pick-' + g.id,
        `<span class="bubble">${i(icon)}</span><span class="grow"><strong>${esc(g.label)}</strong><small>${esc(sub)}</small>${lock ? '<small>' + esc(lock) + '</small>' : ''}</span>` +
          i(selected ? 'check' : 'next'),
        'pickRow',
        `aria-pressed="${selected}" ${lock || g.unlinked ? 'disabled' : ''}`,
      )
    })
    .join('')
  if (list.length > f.limit)
    return cards + btn('ets-more', tr('moreResults', { count: list.length - f.limit }), 'soft')
  return cards || `<small class="nothing">${tr('noMatches')}</small>`
}
