import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import catalogs from '../frontend/catalogs.js'
import { languageOf, translator, errorMessage } from '../frontend/i18n.js'
import { fileId } from '../frontend/filename.js'
import { parse } from '../frontend/model.js'
import { inputCount, outputName } from '../frontend/ets.js'

function checkMessages(expected, actual, path) {
  if (typeof expected === 'string') {
    assert.equal(typeof actual, 'string', path)
    assert.ok(actual.trim(), path)
    const variables = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()
    assert.deepEqual(variables(actual), variables(expected), path)
    return
  }
  assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort(), path)
  for (const [key, value] of Object.entries(expected)) checkMessages(value, actual[key], path + '.' + key)
}

for (const [language, catalog] of Object.entries(catalogs)) {
  test(language + ' has every label and placeholder from the English catalog', () => {
    checkMessages(catalogs.en, catalog, language)
    assert.match(catalog.panel.fallbackId, /^[a-z0-9][a-z0-9_]{0,62}$/)
    assert.equal(languageOf({ language }), language)
  })
}

test('All panel keys used in the sources exist in the English catalog', () => {
  for (const file of readdirSync(new URL('../frontend/', import.meta.url)).filter((file) =>
    file.endsWith('.js'),
  )) {
    const source = readFileSync(new URL('../frontend/' + file, import.meta.url), 'utf8')
    for (const [, key] of source.matchAll(/\btr\('(\w+)'/g)) {
      assert.ok(Object.hasOwn(catalogs.en.panel, key), file + ' · ' + key)
    }
  }
})

test('Uses the HA profile, supports regional codes and falls back to English', () => {
  assert.equal(languageOf({ locale: { language: 'it-IT' }, language: 'en' }), 'it')
  assert.equal(languageOf({ language: 'IT_ch' }), 'it')
  assert.equal(languageOf({ language: 'zz' }), 'en')
  assert.equal(languageOf({}), 'en')
  assert.equal(translator('zz')('save'), 'Save')
})

test('Changing the language preserves names, IDs, address strings and YAML', () => {
  const yaml = readFileSync(new URL('../examples/pendant.yaml', import.meta.url), 'utf8')
  const en = translator('en')
  const it = translator('it')
  assert.deepEqual(parse(yaml, en).model, parse(yaml, it).model)
  assert.equal(String(parse(yaml, en).doc), String(parse(yaml, it).doc))
  assert.equal(fileId('Caffè', '', new Set(), en), fileId('Caffè', '', new Set(), it))
  assert.equal(fileId('💡', '', new Set(), it), 'punto_luce')
  assert.throws(() => fileId('Desk', 'desk', new Set(['desk']), it), /desk.yaml esiste già/)
  assert.throws(() => parse('name: [', en), /Invalid YAML on line/)
  assert.throws(() => parse('name: [', it), /YAML non valido alla riga/)
  assert.equal(inputCount({ inputs: ['a'] }, it), '1 pulsante')
  assert.equal(inputCount({ inputs: ['a', 'b'] }, en), '2 buttons')
  assert.equal(outputName({ output: 'O1' }, en), 'Actuator · O1')
  assert.equal(outputName({ device: 'Luce', output: 'O1' }, en), 'Luce · O1')
})

test('WebSocket errors keep the filename and interpolate values only once', () => {
  const error = {
    translation_domain: 'smart_lights',
    translation_key: 'unknown_key',
    translation_placeholders: { filename: 'desk.yaml', key: 'id{key}' },
    message: 'Fallback',
  }
  assert.equal(errorMessage(error, 'en'), 'desk.yaml · Unknown field · id{key}')
  assert.equal(errorMessage(error, 'it'), 'desk.yaml · Campo sconosciuto · id{key}')
  assert.equal(errorMessage({ ...error, translation_domain: 'other' }, 'it'), 'Fallback')
  assert.equal(errorMessage('Legacy message', 'it'), 'Legacy message')
})
