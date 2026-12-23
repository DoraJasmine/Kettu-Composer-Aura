# Composer Aura Studio

[简体中文](README.md) · **English**

**A little atmosphere for your Kettu composer.**

Composer Aura Studio decorates only Kettu’s bottom composer. Start with a ready-made scene, or mix backdrops, ambient effects, border glows, and pixel companions. Your sidebar, messages, and global colors stay untouched.

![Composer Aura Studio in Kettu](docs/assets/preview-v6-5layers.png)

## Install

1. In Kettu, open **Marketplace → Themes** and search for **Composer Aura Studio**.
2. Click **Install & Activate**, then open the theme’s **Theme Home** and choose a scene.

That’s it. No companion plugin or repository download needed.

## What you get

- **6 complete scenes**: First Snow, Sakura Breeze, Rainy Night, Firefly Night, Aurora, and a Clean Canvas for your own mix.
- **Every layer is adjustable**: Backdrops, ambient effects, border glows, pixel companions, and outer decorations, plus accent colors and motion speed.
- **Reacts to your workflow**: The glow and your companion change as you idle, type, prepare to send, and wait for AI.
- **Decorates only the composer**: No scripts, no permission requests, bundled assets, and full offline use.

## Pick your mood

- **First Snow · Fox**: Frosted scenery, falling snow, icy glows, and a little pixel fox.
- **Sakura Breeze · Cloudling**: Pink mist, drifting petals, soft ribbons of light, and a pixel Cloudling.
- **Rainy Night · Pixel Fox**: A rainy window, pixel rain, and a fox to keep you company.
- **Firefly Night · Calico Cat**: Summer greenery, warm fireflies, and a pixel calico cat.
- **Aurora · Four-Color Beam**: An aurora backdrop with a colorful border glow and no companion.
- **Clean Canvas**: Start with the native surface and turn on only the effects you want.

<details>
<summary><strong>View full-size light and dark previews</strong></summary>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/studio-preview-light.png" alt="Composer Aura Studio light mode preview" /><br/>
      <sub>Light mode</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/studio-preview-dark.png" alt="Composer Aura Studio dark mode preview" /><br/>
      <sub>Dark mode</sub>
    </td>
  </tr>
</table>

</details>

## Make it your own

Open the theme’s **Theme Home**, choose a **Scene**, then adjust any individual layer (includes a pixel fox, calico cat, Cloudling, and four seasonal eastern ink backdrops). Changes preview instantly, with no reload needed.

Light and dark modes are supported. For a completely still composer, set **Motion Pace** to **Still (Reduced Motion)**.

[Read the full customization guide (Chinese)](docs/03-CUSTOMIZATION.md)

## Advanced options

<details>
<summary><strong>Keep your current global theme and add Composer Aura effects</strong></summary>

**Lightweight overlay: ambient effects, border glows, and outer decorations**

1. In Kettu, open **Marketplace → Plugins**, search for **Composer Aura**, and install the companion plugin `@jasmine/composer-aura`.
2. Open **Composer Aura Overlay Studio**, choose your effects, and click **Copy Overlay CSS**.
3. Paste the CSS into your current theme’s **Theme Home → Custom CSS → Apply**.

Once pasted, the effects belong to your current theme, and you can disable the companion plugin.

**Full five-layer overlay: add a backdrop and pixel companion**

Clone this repository, then run:

```bash
node src/overlay/apply-overlay.mjs --theme="C:/path/to/wisteria-mist" \
  --backdrop=snowfield-frost --ambient=snowfall --border=ice-crystal \
  --companion=fox --perimeter=snow-crown --tempo=serene
```

Install the generated theme from `dist/overlays/<theme-name>-composer-aura` in Kettu.

[Read the complete third-party theme overlay guide (Chinese)](docs/03-CUSTOMIZATION.md#32-路径-b无损叠加到第三方全局主题如-wisteria-mist--nord)

</details>

<details>
<summary><strong>Import your own backdrop, GIF, or pixel companion</strong></summary>

**The easiest option: ask an agent**

Open this repository in Kettu or your coding agent, give it an image or asset pack, and say:

> Help me import this into Composer Aura Studio.

The agent will use the repository’s built-in `aura-creator` skill to detect, import, and build the assets. Then install the generated `dist/composer-aura/sh.kettu/themes/composer-user-studio` (**My Assets**) theme in Kettu to keep customizing.

**Prefer the CLI?**

Install Node.js 18 or later, clone this repository, and run:

```bash
# Import an Aseprite pixel companion
node src/cli/aura.mjs import ./my-pet/pet.json --id=my-pet --slow=1.25 --build

# Import a static backdrop
node src/cli/aura.mjs import ./desk-bg.png --slot=backdrop --id=my-desk --build
```

Supported assets include PNG, GIF, SVG, Aseprite, Sprite Sheets, VS Code Pets, Shimeji-ee, VPet, and Lively Wallpaper.

[Read the complete asset import and personal theme guide (Chinese)](docs/03-CUSTOMIZATION.md#33-路径-c创作者素材导入与个人混搭本地源码工具链)

</details>

<details>
<summary><strong>Build from source or develop your own version</strong></summary>

Requires Node.js 18 or later, with no npm dependencies.

```bash
git clone https://github.com/DoraJasmine/Kettu-Composer-Aura.git
cd Kettu-Composer-Aura
npm run build:theme
```

Install the generated `dist/themes/composer-studio` folder as a local theme in Kettu.

For a full build and automated validation:

```bash
npm run build
npm run check
```

[Read the declarative asset pack and source development guide (Chinese)](docs/03-CUSTOMIZATION.md#34-零代码手写包--源码二次开发)

</details>

## Documentation (Chinese)

[Customization](docs/03-CUSTOMIZATION.md) · [Architecture](docs/01-ARCHITECTURE.md) · [Implementation](docs/02-IMPLEMENTATION.md) · [Specifications](docs/04-SPECIFICATIONS.md) · [Precautions](docs/05-PRECAUTIONS.md)

## License

Released under the [MIT License](LICENSE).
