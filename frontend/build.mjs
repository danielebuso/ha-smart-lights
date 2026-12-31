import { writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import catalogs from './catalogs.js'

const component = 'custom_components/smart_lights'
const panel = {}
for (const [language, { panel: labels, ...ha }] of Object.entries(catalogs)) {
  const json = JSON.stringify(ha, null, 2) + '\n'
  writeFileSync(component + '/translations/' + language + '.json', json)
  if (language === 'en') writeFileSync(component + '/strings.json', json)
  panel[language] = { panel: labels, exceptions: ha.exceptions }
}

await build({
  entryPoints: ['frontend/panel.js'],
  outfile: component + '/frontend/panel.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  charset: 'utf8',
  loader: { '.html': 'text' },
  plugins: [{
    name: 'translations',
    setup(builder) {
      // Inline all languages so changing the HA profile needs no network request.
      builder.onLoad({ filter: /[\\/]frontend[\\/]catalogs\.js$/ }, () => ({
        contents: JSON.stringify(panel),
        loader: 'json',
      }))
    },
  }],
})
