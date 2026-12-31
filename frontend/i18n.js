import catalogs from './catalogs.js'

export function languageOf(hass) {
  const language = hass?.locale?.language || hass?.language || 'en'
  const [base, region] = language.toLowerCase().split(/[-_]/)
  const regional = base + '-' + region?.toUpperCase()
  if (region && Object.hasOwn(catalogs, regional)) return regional
  return Object.hasOwn(catalogs, base) ? base : 'en'
}

function format(message, values) {
  if (!values) return message
  return message.replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token)
}

export function translator(language) {
  const messages = catalogs[language]?.panel || catalogs.en.panel
  return (key, values) => format(messages[key] ?? catalogs.en.panel[key] ?? key, values)
}

export const english = translator('en')

// WebSocket errors and reload warnings use the same keys as HA exceptions.
export function errorMessage(error, language) {
  const key = error.translation_key
  if (key && error.translation_domain === 'smart_lights') {
    const entry = catalogs[language]?.exceptions[key] ?? catalogs.en.exceptions[key]
    if (entry) {
      const values = error.translation_placeholders
      const prefix = values?.filename ? values.filename + ' · ' : ''
      return prefix + format(entry.message, values)
    }
  }
  return error.message || String(error)
}
