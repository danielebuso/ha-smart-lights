# Working on Smart Lights

Use Node.js 24 and Python 3.14. Run these commands from the repository root in an isolated Python environment.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-test.txt
npm ci
npm test
ruff check
ruff format --check
python -m unittest discover -s tests
python package.py
```

`npm test` rebuilds the panel and runs the JavaScript tests. The panel tests use jsdom with a simulated Home Assistant connection. jsdom is only a development dependency. Both parsers run the cases in `tests/scalars.json`.

Edit the panel in `frontend/` and include the rebuilt `custom_components/smart_lights/frontend/panel.js` in the same change. The integration uses Home Assistant's Python dependencies at runtime. The local unit tests use stubs and simulated events. They do not connect to Home Assistant, KNX or physical lights.

Use fictional names and addresses for fixtures, screenshots and bug reports. Keep examples disabled. When changing the YAML schema, test the Python and JavaScript parsers, defaults for older files and round trips through the editor. Keep the domain, file stems and unique IDs stable across upgrades.

## Checks on GitHub

Pushes and pull requests run the same build as releases. It tests the panel, checks for stale generated files and builds both ZIPs. A disposable Home Assistant container installs the manual ZIP with networking disabled. It exercises the config flow, a simulated bus, dimming, reloads and recovery from invalid YAML. The Python coverage report combines these runs with the unit tests and requires at least 80% coverage, including branches.

Hassfest checks the packaged manifest. The [HACS Action](https://www.hacs.xyz/docs/publish/action/) validates the public repository. Both must pass before you publish.

## Release

1. On `main`, open **Actions → Release → Run workflow**. Choose the increment and channel. Use `major` and `stable` for the first release. Leave **Dry run** checked to test the candidate without creating a tag.
2. Check the version and download the artifacts. Run the workflow again with the same choices and **Dry run** unchecked. If `main` moves during testing, the workflow stops before tagging.
3. Review the draft, add release notes and publish it. Only the tag and draft jobs have write access. The draft includes the two tested ZIPs and `coverage.svg` for the README.

The version comes from reachable Git tags. For example, from `1.0.0`, `minor` with `beta` gives `1.1.0b1`. Use `current` with `rc` for `1.1.0rc1`, then `current` with `stable` for `1.1.0`. Tags have no `v` prefix. Beta and RC drafts are marked as pre-releases.

From a clean checkout of `main` at `origin/main`, you can also use `npm run release:preview -- patch` or `npm run release -- patch`. The latter runs local checks and prompts to push only the annotated tag. GitHub then builds that tag and prepares a draft.

## Packaging

`python package.py` uses the source manifest version for local builds. Set `SMART_LIGHTS_VERSION` to build a specific release. Only the two packaged manifests change.

| File in `dist/` | Installation layout |
| --- | --- |
| `smart_lights.zip` | `manifest.json` at the archive root for Marketplace and HACS |
| `smart-lights-<version>.zip` | `custom_components/smart_lights/manifest.json` for manual extraction into the HA configuration directory |

Use the two individual ZIPs from one validated build as release assets. The Actions artifact wrapper and GitHub source archives are unsuitable for installation. Before requesting [catalog inclusion](https://www.hacs.xyz/docs/publish/include/), verify installation from the public repository, check the release assets and run the complete HACS and Hassfest checks.

## Add a language

Copy [translations/en.json](translations/en.json) to a file named after the Home Assistant language code, for example `translations/fr.json`. This is the only file to translate. Use [Italian](translations/it.json) as a second example.

- Translate the values in `config`, `entity`, `exceptions` and `panel`. Keep keys, placeholders such as `{fixture}`, YAML options and entity domains intact.
- Use only lowercase ASCII letters, digits and underscores for `panel.fallbackId`. This is the filename used when a fixture name has no usable letters or digits.
- Run `npm test` to check missing keys and placeholders. Run `npm run build` and include the generated files in the same change.

The build discovers languages by filename. It writes the native HA translation files, mirrors the English strings into `strings.json` and bundles the panel labels. Edit the source under `translations/` to avoid losing edits on the next build. The panel tries the selected regional language, the base language and finally English.
