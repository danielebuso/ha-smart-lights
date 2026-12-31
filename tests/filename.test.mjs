import test from 'node:test'
import assert from 'node:assert/strict'
import { fileId } from '../frontend/filename.js'

test('Genera il nome per il file dalla configurazione, anche con accenti e simboli', () => {
  const files = new Set()
  assert.equal(fileId('Lampada da lettura', '', files), 'lampada_da_lettura')
  assert.equal(fileId(' ✨ Caffè / L’ingresso — 2! ', '', files), 'caffe_l_ingresso_2')
  assert.equal(fileId('💡', ' ', files), 'light_fixture')
})
test('Evita le collisioni anche quando il nome normalizzato è lungo', () => {
  const files = new Set(['studio', 'studio_2', 'studio_4'])
  assert.equal(fileId('Studio', '', files), 'studio_3')
  const long = 'a'.repeat(63)
  assert.equal(fileId(long, '', new Set([long])), 'a'.repeat(61) + '_2')
})
test('Rispetta il nome avanzato e rifiuta i duplicati e i percorsi non validi', () => {
  const files = new Set(['salone'])
  assert.equal(fileId('Studio', ' scrivania_1.yaml ', files), 'scrivania_1')
  assert.equal(fileId('Studio', 'scrivania_1', files), 'scrivania_1')
  assert.throws(() => fileId('Studio', 'salone', files), /already exists/)
  for (const bad of ['_luce', 'è', 'A', 'luce salone', '../luce', '.yaml', 'a'.repeat(64)])
    assert.throws(() => fileId('Studio', bad, files), /63/)
})
