// Node loads the source files for builds and tests. The browser only gets JSON.
import { readFileSync, readdirSync } from 'node:fs'

const directory = new URL('../translations/', import.meta.url)
const catalogs = {}
for (const file of readdirSync(directory).sort()) {
  if (!file.endsWith('.json')) continue
  const language = file.slice(0, -5)
  if (!/^[a-z]{2,3}(-[A-Z]{2})?$/.test(language)) throw Error('Invalid language code in ' + file)
  catalogs[language] = JSON.parse(readFileSync(new URL(file, directory), 'utf8'))
}

export default catalogs
