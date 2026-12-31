const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { JSDOM } = require('jsdom')
const yaml = require('yaml')
const bundle = readFileSync('custom_components/smart_lights/frontend/panel.js', 'utf8')
const desk = 'name: Desk\nenabled: true\nlights: [light.desk_bulb]\ncontrols: []\npower: []\n'
const kitchen = desk.replace('Desk', 'Kitchen').replace('desk', 'kitchen')
const tick = () => new Promise((resolve) => setImmediate(resolve))

async function open(t, { files = { desk }, states = {}, project = null, native = true } = {}) {
  const { window } = new JSDOM('<smart-lights-panel></smart-lights-panel>', {
    runScripts: 'outside-only',
    url: 'http://localhost/',
  })
  t.after(() => {
    window.close()
    assert.deepEqual(errors, [])
  })
  const confirms = []
  const saved = []
  const errors = []
  window.addEventListener('error', (event) => errors.push(event.message))
  window.confirm = (text) => {
    confirms.push(text)
    return true
  }
  if (native) window.customElements.define('ha-select', class extends window.HTMLElement {})
  window.eval(bundle)
  const panel = window.document.querySelector('smart-lights-panel')
  const docs = Object.fromEntries(Object.entries(files).map(([id, text]) => [id, { text, revision: 'r' }]))
  panel.hass = {
    language: 'it',
    states,
    async callWS(message) {
      if (message.type === 'knx/get_knx_project') return project
      if (message.op === 'save') {
        saved.push(yaml.parse(message.text))
        docs[message.slug] = { text: message.text, revision: 's' }
      }
      return { files: docs, virtual: [], error: '' }
    },
  }
  await tick()
  const find = (selector) => panel.shadowRoot.querySelector(selector)
  const click = (action) => find('[data-a="' + action + '"]').click()
  function fill(selector, value) {
    const field = find(selector)
    field.value = value
    for (const name of ['input', 'change']) field.dispatchEvent(new window.Event(name, { bubbles: true }))
  }
  const set = (key, value) => fill('[data-key="' + key + '"]', value)
  function select(index) {
    if (!native) return set('file', String(index))
    find('.points ha-select').dispatchEvent(
      new window.CustomEvent('selected', { detail: { value: String(index) } }),
    )
  }
  async function save() {
    const button = find('[data-a="save"]')
    if (button && !button.hasAttribute('disabled')) click('save')
    await tick()
    assert.deepEqual(errors, [])
    return saved.at(-1)
  }
  return { find, click, set, fill, confirms, select, save }
}

function ets(outputs = 0) {
  const input = {
    device_address: '1.1.40',
    text: '[I1]',
    flags: { transmit: true },
    group_address_links: ['4/0/11', '4/0/22'],
  }
  const output = (device_address) => ({ device_address, text: '[O1]', flags: { write: true } })
  return {
    group_addresses: {
      switch: {
        address: '4/0/11',
        name: 'Desk SW',
        dpt: '1.001',
        communication_object_ids: ['input', 'a', 'b'].slice(0, 1 + outputs),
      },
      central: {
        address: '4/0/22',
        name: 'All lights SW',
        dpt: '1.001',
        communication_object_ids: ['input', 'c'],
      },
    },
    communication_objects: { input, a: output('1.1.50'), b: output('1.1.51'), c: output('1.1.52') },
  }
}

async function pickKnx(t, outputs) {
  const ui = await open(t, { project: ets(outputs) })
  ui.click('addControl')
  ui.set('newControl', 'knx')
  ui.click('ets-pick-4/0/11')
  return ui
}

test('01 · Un altro comando non diventa automaticamente feedback', async (t) => {
  const ui = await pickKnx(t, 0)
  ui.click('ets-confirm')
  const saved = await ui.save()
  assert.equal(saved.controls[0].address, '4/0/11')
  assert.notEqual(saved.knx?.state, '4/0/22')
})

test('01 · Due ricevitori richiedono almeno lo stesso avviso di uno', async (t) => {
  const ui = await pickKnx(t, 2)
  assert.ok(ui.find('.knxNote.warn'))
})

test('04 · Una modifica scartata non ricompare al salvataggio successivo', async (t) => {
  const ui = await open(t, { files: { desk, kitchen } })
  ui.click('mode')
  ui.fill('.settings textarea', desk.replace('power: []', 'power: [{entity: switch.other, keep_on: false}]'))
  ui.select(1)
  ui.select(0)
  assert.equal(ui.confirms.length, 1)
  ui.set('name', 'New label')
  const saved = await ui.save()
  assert.equal(saved.name, 'New label')
  assert.deepEqual(saved.power, [])
})

const bell = { 'event.doorbell': { attributes: { event_types: ['ring'] } } }
for (const states of [bell, {}]) {
  const label = Object.keys(states).length ? 'campanello' : 'telecomando inesistente'
  test('05 · Nessuna associazione implicita con ' + label, async (t) => {
    const ui = await open(t, { states })
    ui.click('addControl')
    ui.set('newControl', 'zigbee')
    assert.equal(ui.find('[data-key="choose.controls.0.entity"]').value, '')
    ui.click('ets-confirm')
    assert.ok(ui.find('.draftError').textContent)
    assert.equal(await ui.save(), undefined)
    ui.click('ets-close')
    assert.deepEqual((await ui.save()).controls, [])
  })
}

test('05 · Cambiando pulsante non eredito un evento estraneo', async (t) => {
  const ui = await open(t, {
    states: { ...bell, 'event.remote': { attributes: { event_types: ['press'] } } },
  })
  ui.click('addControl')
  ui.set('newControl', 'zigbee')
  ui.set('choose.controls.0.entity', 'event.doorbell')
  ui.set('controls.0.event', 'ring')
  ui.set('choose.controls.0.entity', 'event.remote')
  assert.equal(ui.find('[data-key="controls.0.event"]').value, '')
  ui.click('ets-confirm')
  assert.ok(ui.find('.draftError').textContent)
  ui.set('controls.0.event', 'press')
  ui.click('ets-confirm')
  const [control] = (await ui.save()).controls
  assert.equal(control.entity, 'event.remote')
  assert.equal(control.event, 'press')
})

test('08 · Eliminando un ingresso con ETS disponibile conservo il feedback della luce', async (t) => {
  const project = ets()
  project.group_addresses.central.name = 'Desk FB'
  project.group_addresses.central.communication_object_ids = ['input']
  const content = desk.replace(
    'controls: []',
    'controls: [{name: Wall, address: 4/0/11, action: on_off},{name: Remote, entity: event.remote, event: single, action: toggle}]\nknx: {state: 4/0/22}',
  )
  const ui = await open(t, { files: { desk: content }, project })
  ui.click('edit-0')
  ui.click('ets-delete')
  const saved = await ui.save()
  assert.equal(saved.controls.length, 1)
  assert.equal(saved.knx?.state, '4/0/22')
})

test('Pulsante con dimming, annullamento, sostituzione ed eliminazione', async (t) => {
  const states = {
    'event.remote': { attributes: { event_types: ['press', 'up', 'down', 'release'] } },
    'event.other': { attributes: { event_types: ['click'] } },
  }
  const ui = await open(t, { states })
  ui.click('addControl')
  ui.set('newControl', 'event')
  ui.set('choose.controls.0.entity', 'event.remote')
  ui.set('controls.0.event', 'press')
  ui.find('[data-key="useDim"]').click()
  ui.set('controls.0.hold.up', 'up')
  ui.set('controls.0.hold.down', 'down')
  ui.set('controls.0.hold.stop', 'release')
  ui.click('ets-confirm')
  assert.deepEqual((await ui.save()).controls[0].hold, { up: 'up', down: 'down', stop: 'release' })
  ui.click('edit-0')
  ui.set('choose.controls.0.entity', 'event.other')
  assert.equal(ui.find('[data-key="useDim"]').checked, false)
  ui.click('ets-close')
  assert.equal((await ui.save()).controls[0].hold.up, 'up')
  ui.click('edit-0')
  ui.set('choose.controls.0.entity', 'event.other')
  ui.set('controls.0.event', 'click')
  ui.click('ets-confirm')
  const [control] = (await ui.save()).controls
  assert.equal(control.event, 'click')
  assert.equal(control.hold, undefined)
  ui.click('edit-0')
  ui.click('ets-delete')
  assert.deepEqual((await ui.save()).controls, [])
})

test('Un evento inserito a mano funziona anche senza inventario', async (t) => {
  const ui = await open(t)
  ui.click('addControl')
  ui.set('newControl', 'event')
  ui.set('choose.controls.0.entity', 'custom')
  ui.set('controls.0.entity', 'event.at_desk')
  ui.set('controls.0.event', 'hold')
  ui.click('ets-confirm')
  assert.equal((await ui.save()).controls[0].entity, 'event.at_desk')
})

test('Selettore HTML e annullamento ripristinano documento e nome', async (t) => {
  const ui = await open(t, { files: { desk, kitchen }, native: false })
  ui.set('name', 'Temporary')
  ui.select(1)
  assert.equal(ui.find('.points option').textContent, 'Desk')
  ui.select(0)
  assert.equal(ui.find('[data-key="name"]').value, 'Desk')
  ui.set('name', 'Label')
  ui.click('cancel')
  assert.equal((await ui.save()).name, 'Desk')
})

test('Il feedback ETS ha indirizzo visibile e richiede una scelta esplicita', async (t) => {
  const project = ets()
  project.group_addresses.central.name = 'Desk FB'
  project.group_addresses.central.communication_object_ids = ['input']
  const ui = await open(t, { project })
  ui.click('addControl')
  ui.set('newControl', 'knx')
  ui.click('ets-pick-4/0/11')
  const feedback = ui.find('[data-key="draft.feedback"]')
  assert.equal(feedback.checked, false)
  assert.match(feedback.closest('label').textContent, /4\/0\/22/)
  feedback.click()
  ui.click('ets-confirm')
  assert.equal((await ui.save()).knx.state, '4/0/22')
  ui.click('edit-0')
  ui.click('ets-confirm')
  assert.equal((await ui.save()).knx.state, '4/0/22')
  ui.click('edit-0')
  ui.find('[data-key="draft.feedback"]').click()
  ui.click('ets-confirm')
  assert.equal((await ui.save()).knx, undefined)
})

test('Un progetto esteso mantiene accessibili tutti i pulsanti', async (t) => {
  const project = ets()
  for (let i = 1; i <= 70; i++) {
    project.group_addresses['lamp' + i] = {
      address: '1/1/' + i,
      name: 'Light ' + i + ' SW',
      dpt: '1.001',
      communication_object_ids: ['input'],
    }
  }
  const ui = await open(t, { project })
  ui.click('addControl')
  ui.set('newControl', 'knx')
  assert.equal(ui.find('.matches').querySelectorAll('.pickRow').length, 50)
  ui.click('ets-more')
  assert.ok(ui.find('[data-a="ets-pick-1/1/70"]'))
  ui.fill('[data-draft="query"]', 'Light 70')
  assert.equal(ui.find('.matches').querySelectorAll('.pickRow').length, 1)
  ui.click('ets-pick-1/1/70')
  ui.click('ets-confirm')
  assert.equal((await ui.save()).controls[0].address, '1/1/70')
})

test('Anteprima di due lampadine e passaggio da relè KNX a presa HA', async (t) => {
  const text = readFileSync('examples/pendant.yaml', 'utf8')
  const ui = await open(t, { files: { pendant: text }, states: { 'switch.plug': { attributes: {} } } })
  ui.click('fold-curve')
  assert.equal(ui.find('.chart').querySelectorAll('circle').length, 2)
  assert.match(ui.find('#slread').textContent, /78%.*58%/)
  ui.click('power')
  assert.equal(ui.find('.power').getAttribute('aria-pressed'), 'false')
  ui.click('supplyEdit')
  ui.set('draft.kind', 'ha')
  ui.set('draft.chooseEntity', 'switch.plug')
  ui.click('ets-confirm')
  const saved = await ui.save()
  assert.deepEqual(saved.power, [{ entity: 'switch.plug', keep_on: true }])
  assert.deepEqual(saved.knx, yaml.parse(text).knx)
})

test('Un comando KNX nuovo non sostituisce un feedback già attivo', async (t) => {
  const text = desk + 'knx: {brightness_state: 2/4/8, brightness_feedback: always}\n'
  const ui = await open(t, { files: { desk: text }, project: ets() })
  ui.click('addControl')
  ui.set('newControl', 'knx')
  ui.click('ets-pick-4/0/11')
  ui.click('ets-confirm')
  assert.deepEqual((await ui.save()).knx, yaml.parse(text).knx)
})
