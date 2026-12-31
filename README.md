<!-- ha-marketplace:exclude-start -->
<h1 align="center">
  <img src="custom_components/smart_lights/brand/icon.png" width="72" height="72" alt=""><br>
  Smart Lights
</h1>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=danielebuso&amp;repository=ha-smart-lights&amp;category=integration"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" width="255" height="40" alt="Open Smart Lights in the Home Assistant Marketplace"></a>
</p>

<p align="center"><a href="docs/it.md">Guida in italiano</a> · <a href="CONTRIBUTING.md">Development</a></p>

<p align="center">
  <a href="https://github.com/danielebuso/ha-smart-lights/actions/workflows/checks.yml"><img src="https://github.com/danielebuso/ha-smart-lights/actions/workflows/checks.yml/badge.svg?branch=main&amp;event=push" alt="Build and validation"></a>
  <a href="https://github.com/danielebuso/ha-smart-lights/releases"><img src="https://img.shields.io/github/v/release/danielebuso/ha-smart-lights?include_prereleases&amp;label=release" alt="Latest release, including pre-releases"></a>
  <a href="CONTRIBUTING.md#checks-on-github"><img src="https://github.com/danielebuso/ha-smart-lights/releases/latest/download/coverage.svg" alt="Python test coverage of the latest stable release"></a>
  <a href="#hacs-custom-repository"><img src="https://img.shields.io/badge/HACS-custom-41BDF5" alt="Add as a custom repository in HACS"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-087eb4" alt="MIT license"></a>
</p>
<!-- ha-marketplace:exclude-end -->

If the wall button in your kitchen switches off the KNX relay, your Hue bulbs lose power and you can’t turn them back on from the app.

With Smart Lights, you can use the same button to switch and dim the bulbs. The relay stays on and you can still control it separately.

![Two bulbs, a KNX keypad and a wireless button in the Smart Lights panel](docs/panel-en.png)

You can set a brightness offset for each bulb. In this example, if you move the slider to 65%, one bulb goes to 78% and the other to 58%. At full brightness, both reach 100%.

## Examples

- [A desk lamp](examples/desk.yaml) controlled by a long press on a KNX button. There’s no relay involved.
- [Two bulbs in one fixture](examples/pendant.yaml) controlled from a KNX keypad and a wireless button. The relay stays on when you turn the light off.
- [A lamp on a smart plug](examples/event_button.yaml) controlled by a remote that exposes an `event.*` entity in Home Assistant. This one works without KNX.

The examples start disabled. Replace the entity IDs, group addresses and event names with your own before enabling them.

## Install

Smart Lights requires Home Assistant 2026.12.3 or later. The panel follows your Home Assistant language and falls back to English. English and Italian are included.

Choose one installation method. Back up Home Assistant before changing an existing installation.

### [Home Assistant Marketplace](https://www.home-assistant.io/integrations/marketplace/)

Under **Settings → Marketplace → Add from link**, enter `danielebuso/ha-smart-lights`. Connect GitHub if prompted. Select **Integration** if asked and install the desired version.

### [HACS custom repository](https://www.hacs.xyz/docs/faq/custom_repositories/)

If you use HACS, choose **Custom repositories**, add `https://github.com/danielebuso/ha-smart-lights` as **Integration** and download Smart Lights.

### Manual

Download `smart-lights-<version>.zip` from [Releases](https://github.com/danielebuso/ha-smart-lights/releases). Extract it in your Home Assistant configuration directory. Check for `custom_components/smart_lights/manifest.json`. The other archive, `smart_lights.zip`, is for the Marketplace and HACS.

### After installation

Restart Home Assistant. For a new installation, open **Settings → Devices & services → Add integration → Smart Lights**. One entry manages all fixtures. To upgrade, keep the existing entry and the files under `/config/smart_lights/`. Refresh the browser after the restart.

## Set up the first fixture

1. Open **Smart Lights** in the sidebar as an administrator. Enter a name, choose a physical bulb and press **Configure**. You can also paste an example with **Paste YAML**.
2. Add any other bulbs and choose **Add control** for each input. A button needs to send a signal independently of the relay. Smart Lights cannot keep bulbs online if the button cuts power directly.
3. For a wireless button, choose its event entity and the press you want to use. If the device lists its events, pick one from the menu. Otherwise enter the event name. For dimming, choose separate events for up, down and release.
4. Add a power source only if needed. Leave **Keep the bulbs powered** enabled to turn the bulbs off in software. **Confirm** updates the draft. **Preview** simulates the result locally. **Listen** reads live KNX traffic.
5. Click **Save** while the fixture is still disabled. Check device IDs and addresses. Disable old automations for those inputs and check for other senders on feedback addresses. Select **Enable this fixture** and save again.
6. Put the new virtual `light.*` on your dashboard. Keep the hardware control separate. To go back to your old automations, disable the fixture and save first.

Smart Lights uses existing Home Assistant entities. It creates no helpers or automations and makes no changes to ETS.

## Configuration and backups

The panel and a text editor work on the same UTF-8 files, one per fixture in `/config/smart_lights/`. You can back up this directory in a private Git repository. The name is generated automatically. **Advanced options** lets you override it before the first save.

```yaml
name: Desk lamp
enabled: false
lights:
  - light.desk_bulb
controls:
  - name: Long press
    address: "5/0/9"
    action: toggle
power: []
```

- The filename without `.yaml` is the unique ID. Change `name` to rename a fixture and keep the filename. Use 1–63 lowercase letters, digits or underscores, starting with a letter or digit.
- Saving applies a validated draft immediately. Home Assistant checks external changes every 10 seconds. Choose **Reload** to refresh the panel and KNX project. Setting `enabled: true` in a file activates it on the next successful reload.
- If a file changed while you were editing, copy your draft before reloading. The panel refuses a stale revision. Files are validated together. A failed reload keeps the last working setup in memory until restart. Fix the file before restarting.
- Each file can be up to 32 KiB. Avoid duplicate keys, aliases and includes. A bulb, input binding, relay or feedback address can belong to only one active fixture. Avoid groups containing the virtual light itself.

If you break two YAML files while editing them by hand, you can fix and save them one at a time in the panel. The running configuration changes once all the files pass validation. In this version, `010` means 10 and `4.0` is accepted as 4. Check any numbers with leading zeros when importing files.

Disabling a fixture keeps its entity IDs. Deleting it from the panel removes its light and any dedicated KNX switch from the entity registry. Switching an active fixture from KNX power to a smart plug removes the old power switch. Removing a YAML file outside the panel keeps the IDs in case the file comes back.

## Controls, dimming and power

| Setting | Behavior |
| --- | --- |
| `controls` | List KNX commands and/or HA events. `on_off` follows a KNX 0 or 1. `toggle` inverts on every incoming write. `on` and `off` force a state. |
| `address` and `dim` | Use a three-level KNX group address for switching. The optional DPT 3.007 address starts a continuous ramp and stops on 0 or 8. Smart Lights uses direction and stop, ignoring step sizes. |
| `entity`, `event` and `hold` | Use an `event.*` entity with an `event_type` attribute. Map separate up, down and release events for dimming. Raw ZHA or MQTT events need an adapter. |
| `brightness` | `restore` defaults to true. `travel_seconds` ranges from 1 to 12 and defaults to 4. Set `offsets` by bulb ID from −100 to +100 percentage points. |
| `power` | Use `[]` or one active supply. Choose an existing `switch.*` or `light.*` entity, or a KNX `switch` address with optional `state`. KNX supplies get a dedicated hardware switch. Multiple supplies can be saved only in a disabled draft. |
| `keep_on` | Set to true to preserve power on software off. False also turns off the supply. When restoring power, the integration waits up to 10 seconds for bulbs to return. |

### KNX feedback

The panel can suggest switching, dimming and power addresses from an ETS project already imported into [Home Assistant KNX](https://www.home-assistant.io/integrations/knx/). Review suggestions and use **Listen** or manual entry for missing or ambiguous matches. Project lookup and incoming telegrams depend on Home Assistant's KNX implementation.

On new controls, KNX feedback starts off. Check the addresses shown before you enable it. Removing a button leaves the fixture’s feedback in place, so a display can still follow changes from the app or another button.

Use a separate address for each type of feedback on the fixture. If another integration already reports on/off, omit `knx.state`. Each feedback address should have one sender. For example, to send intermediate brightness levels to a KNX display, add this block to the fixture.

```yaml
knx:
  brightness_state: "4/4/11"
  brightness_feedback: always
```

- **`final`** (default) reports the last level on release or at the end of the ramp. Dashboard sliders and direct bulb changes settle for 500 ms before reporting.
- **`always`** also reports intermediate levels. Choose it in **Advanced options → KNX brightness feedback**.

Both modes suppress repeated identical updates, report off as zero and leave on/off feedback independent. Reads can return the current value while dimming. The optional `brightness_feedback` setting requires `brightness_state`.

## Troubleshooting

If a bulb is unavailable, Smart Lights still tries the others and reports which ones failed. With `keep_on: false`, turning the fixture off also switches off the power supply even if one of the bulbs didn’t respond. In a mixed group, only dimmable bulbs contribute brightness readings.

If a press toggles twice, check for old automations and for a second write on release. Use `on_off` when the keypad already sends the desired state. If the light disappears after a restart, check the panel for YAML errors and verify that the fixture is enabled.

[Report an issue](https://github.com/danielebuso/ha-smart-lights/issues) in English or Italian with a minimal, anonymized example. See [Contributing](CONTRIBUTING.md) to build the panel and run tests.

[MIT license](LICENSE) · [Bundled YAML library license](custom_components/smart_lights/frontend/YAML-LICENSE.txt)
