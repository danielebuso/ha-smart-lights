import test from 'node:test'
import assert from 'node:assert/strict'
import { parse } from '../frontend/model.js'

const base = 'name: Scrivania\nlights: [light.demo]\ncontrols: []\nknx:\n'
const level = base + '  brightness_state: 4/4/11\n'

test('Le configurazioni esistenti non richiedono modifiche e supportano il solo livello', () => {
  assert.deepEqual(parse(level).model.knx, { brightness_state: '4/4/11' })
  for (const mode of ['final', 'always']) {
    const { doc, model } = parse(level + '  brightness_feedback: ' + mode)
    assert.equal(model.knx.brightness_feedback, mode)
    assert.deepEqual(parse(String(doc)).model.knx, model.knx)
  }
})

test('Un modo di invio richiede un indirizzo di luminosità e un valore noto', () => {
  assert.throws(() => parse(base + '  state: 4/1/11\n  brightness_feedback: always'))
  for (const invalid of ['true', '1', 'periodic', 'null', '[always]']) {
    assert.throws(() => parse(level + '  brightness_feedback: ' + invalid))
  }
})
