import test from 'node:test'
import assert from 'node:assert/strict'
import { parse } from '../frontend/model.js'
import cases from './scalars.json' with { type: 'json' }

test('Durata e nomi sono interpretati allo stesso modo dai due parser YAML', () => {
  for (const { token, expected } of cases) {
    const text =
      'name: 2026-12-31\nlights: [light.a]\ncontrols: []\nbrightness: {travel_seconds: ' + token + '}'
    if (expected === null) {
      assert.throws(() => parse(text), token)
      continue
    }
    const { model, doc } = parse(text)
    assert.equal(model.name, '2026-12-31')
    assert.equal(model.brightness.travel_seconds, expected, token)
    assert.deepEqual(parse(String(doc)).model, model)
  }
})
