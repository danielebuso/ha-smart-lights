<!-- ha-marketplace:exclude-start -->
<h1 align="center">
  <img src="custom_components/smart_lights/brand/icon.png" width="72" height="72" alt=""><br>
  Smart Lights
</h1>
<!-- ha-marketplace:exclude-end -->

<p align="center">Turn your smart bulbs off at the wall and back on from the app.</p>

<!-- ha-marketplace:exclude-start -->
<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=danielebuso&amp;repository=ha-smart-lights&amp;category=integration"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" width="255" height="40" alt="Open Smart Lights in the Home Assistant Marketplace"></a>
</p>

<p align="center"><a href="docs/it.md">Italiano</a> · <a href="CONTRIBUTING.md">Development</a></p>

<p align="center">
  <a href="https://github.com/danielebuso/ha-smart-lights/actions/workflows/checks.yml"><img src="https://github.com/danielebuso/ha-smart-lights/actions/workflows/checks.yml/badge.svg?branch=main&amp;event=push" alt="Build and validation"></a>
  <a href="https://github.com/danielebuso/ha-smart-lights/releases"><img src="https://img.shields.io/github/v/release/danielebuso/ha-smart-lights?include_prereleases&amp;label=release" alt="Latest release, including pre-releases"></a>
  <a href="CONTRIBUTING.md#checks-on-github"><img src="https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fgithub.com%2Fdanielebuso%2Fha-smart-lights%2Freleases%2Flatest%2Fdownload%2Fcoverage.svg&amp;query=(%2F%2F*%5Blocal-name()%3D%22text%22%5D)%5Blast()%5D&amp;label=coverage&amp;color=238636" alt="Python test coverage of the latest stable release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-087eb4" alt="MIT license"></a>
</p>
<!-- ha-marketplace:exclude-end -->

If the wall button in your kitchen switches off the KNX relay, both Hue bulbs lose power and you can’t turn them back on from the app.

With Smart Lights, you can use the same button to control the bulbs. Press it to turn them on or off. Hold it to dim them. The relay stays on and you can still control it separately.

![Two bulbs, a KNX keypad and a wireless button in the Smart Lights panel](docs/panel-en.png)

In this [example](examples/pendant.yaml), a KNX keypad and a wireless button both control the same two bulbs. You get one light to add to your Home Assistant dashboard without setting up any automations or helpers.

If one bulb casts too much light on the table, you can turn it down relative to the other under **Brightness distribution**. Here the right bulb has an offset of −20 percentage points. At 65% on the slider, the left bulb is at 78% and the right one at 58%. Move the slider all the way up and both reach 100%.

## What you need

- One or more bulbs already set up in Home Assistant.
- A KNX button or a [wireless button](examples/event_button.yaml) that reports presses through an `event.*` entity.
- If you also want to control power, you can use a KNX relay, a smart plug or another `switch.*` or `light.*` entity.

Your button needs to send a command independently of the relay. If it cuts power to the bulbs directly, Smart Lights can’t keep them powered.

## Install

Requires Home Assistant 2026.12.3 or later.

1. In **Settings → Marketplace → Add from link**, paste `danielebuso/ha-smart-lights` and select **Add**. Connect GitHub if prompted.
2. Select **Smart Lights → Install**. Restart Home Assistant and refresh the page.
3. Go to **Settings → Devices & services → Add integration** and search for **Smart Lights**.

<details>
<summary>Manual installation and updates</summary>

Back up Home Assistant before updating. Download `smart-lights-<version>.zip` from [Releases](https://github.com/danielebuso/ha-smart-lights/releases) and extract it into your Home Assistant configuration directory. Check for `custom_components/smart_lights/manifest.json`.

To update, replace only `custom_components/smart_lights/`. Your fixtures are stored in `/config/smart_lights/`. Restart Home Assistant and refresh the page.

</details>

## Set up your first light

1. Sign in as an administrator and open **Smart Lights** in the sidebar. Name the fixture, select the first bulb and click **Configure**.
2. Use **Add light** to select the other bulbs in the fixture.
3. Choose **Add control** for each button. If you’ve imported your ETS project into Home Assistant, you can pick the suggested KNX addresses for switching and dimming. You can also click **Listen** and press the wall button.
4. For a wireless button, choose its event entity and the press you want to use. For dimming, select the events for up, down and release.
5. If you have a relay or smart plug, you can add it under **Power supply**. Leave **Keep the bulbs powered** on.
6. Try the buttons in **Preview** and save with the fixture disabled. The preview simulates the controls. **Listen** reads live KNX traffic.

Disable any automations that use the same buttons before you switch over. Then select **Enable this fixture** and click **Save**.

## A desk lamp without a relay

Press the wall button in your office briefly and it still controls the ceiling light. Hold it down to switch just the IKEA bulb in your desk lamp on or off.

In ETS, assign a separate group address to the long press and send one write per press. In Smart Lights, select the desk bulb, add the control and leave **Power supply** empty. The lamp stays plugged in.

## YAML configuration

When you save a fixture in the panel, Smart Lights writes a YAML file to `/config/smart_lights/`. You can edit the same file by hand or keep the directory in a private Git repository.

<details>
<summary>See the YAML for the desk lamp</summary>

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

To try it, select **Paste YAML** and replace `light.desk_bulb` and `5/0/9` with your own entity ID and group address before enabling the fixture.

</details>

Home Assistant checks for file changes every 10 seconds. If a file contains an error, the last valid configuration stays active until you restart. Fix the file before restarting.

See the [configuration guide](docs/configuration.md) for all YAML fields, KNX feedback settings and troubleshooting.

[Report an issue](https://github.com/danielebuso/ha-smart-lights/issues)
