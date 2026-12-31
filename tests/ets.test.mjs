import test from 'node:test'
import assert from 'node:assert/strict'
import { projectIndex, match } from '../frontend/ets.js'
function fixture() {
  const p = { info: { name: 'Lab' }, group_addresses: {}, communication_objects: {} }
  const add = (name, address, main, sub, kind, count = 2) => {
    const ids = []
    for (let n = 0; n < count; n++) {
      const id = address + '-' + n
      ids.push(id)
      p.communication_objects[id] = {
        text: kind ? '[I2]' : '[O7]',
        device_address: '1.1.' + (kind ? n + 2 : 1),
        flags: { transmit: kind || name.endsWith(' FB'), write: !kind },
        group_address_links: [address],
      }
    }
    p.group_addresses[address] = {
      name,
      address,
      dpt: count ? { main, sub } : null,
      communication_object_ids: ids,
    }
  }
  add('Area - Luce SW', '2/1/10', 1, 1, true)
  add('Area - Luce FB', '3/0/17', 1, 6, true)
  add('Area - Luce DIM', '4/2/19', 3, 7, true)
  add('Area - Luce DIM FB', '2/3/45', 5, 1, true)
  add('Area - Alimentazione luce SW', '4/2/23', 1, 6, false, 1)
  add('Area - Alimentazione luce FB', '1/1/50', 1, 6, false, 1)
  add('Area - Libera SW', '1/0/41', 1, 1, false, 0)
  return p
}
test('Match channel and function across unrelated address numbers', () => {
  const index = projectIndex(fixture())
  const [g] = index.candidates(false)
  assert.equal(g.inputs.length, 2)
  assert.equal(g.dim, '4/2/19')
  assert.equal(g.state, '3/0/17')
  assert.equal(g.brightness_state, '2/3/45')
  assert.equal(index.lookup(g.dim).role, 'dim')
  assert.equal(g.suggestion, '4/2/23')
  assert.equal(index.byId(g.suggestion).state, '1/1/50')
  assert.equal(index.byId(g.suggestion).output, 'O7')
  assert.ok(index.byId('1/0/41').unlinked)
  assert.ok(match(g, 'area 4/2/19'))
})
test('No association by similar name alone', () => {
  const p = fixture()
  for (const id of p.group_addresses['4/2/19'].communication_object_ids)
    p.communication_objects[id].text = '[I5]'
  assert.equal(projectIndex(p).findGA('2/1/10').dim, undefined)
  assert.deepEqual(projectIndex(null).candidates(false), [])
})
