import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { parse, levels } from '../frontend/model.js'

const examples = new URL('../examples/', import.meta.url)
const read = (file) => readFileSync(new URL(file, examples), 'utf8')

test('Public examples open disabled and survive a panel YAML round trip', () => {
  for (const file of readdirSync(examples).filter((name) => name.endsWith('.yaml'))) {
    const { doc, model } = parse(read(file))
    assert.equal(model.enabled, false)
    assert.deepEqual(parse(String(doc)).model, model)
  }
})

test('The pendant preview combines two controls and offsets independent of bulb order', () => {
  const { model } = parse(read('pendant.yaml'))
  assert.equal(model.controls.length, 2)
  assert.deepEqual(levels(65, model), [78, 58])
  model.lights.reverse()
  assert.deepEqual(levels(65, model), [58, 78])
})

test('The desk and wireless remote examples have independent requirements', () => {
  assert.deepEqual(parse(read('desk.yaml')).model.power, [])
  const { model } = parse(read('event_button.yaml'))
  assert.equal(model.knx, undefined)
  assert.equal(model.power[0].entity, 'switch.reading_plug')
})
