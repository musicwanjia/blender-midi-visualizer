# Blender MIDI Visualizer

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Blender](https://img.shields.io/badge/Blender-4.0%2B-orange.svg)](https://www.blender.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6.svg)](https://www.typescriptlang.org/)

Convert standard `.mid` / `.midi` files directly in your browser into self-contained **Blender 4.0+ Python (`bpy`) automation scripts** that generate glowing 3D bouncing-note music visualization animations.

> **中文简介**：将 MIDI 文件在浏览器端解析并一键转换为可直接运行的 Blender 4.0+ Python 自动化脚本，自动构建发光材质、暗黑反光地面、3D 贝塞尔弹跳轨迹、拖尾音符球体与跟随摄像机。

---

## Features

- **100% Client-Side MIDI Parsing** — Parses multi-track `.mid` / `.midi` binary files locally in the browser using `@tonejs/midi` with zero server uploads.
- **Self-Contained Blender Python (`bpy`) Output** — Generates a clean, ready-to-run `blender_script.py` requiring no external Blender add-ons.
- **Automated 3D Scene Pipeline**:
  - Resets scene objects, materials, and curves cleanly (`clear_scene`).
  - Configures Blender's Compositor with a `FOG_GLOW` glare node (`setup_compositor`).
  - Builds cyan emission materials (`Glow_Material`, `Note_Material`) and a metallic reflective dark floor (`Floor_Material`) with a pure black world background.
  - Generates glowing cylinder note markers positioned by timestamp and MIDI pitch.
  - Constructs a smooth 3D Bezier bounce trajectory (`setup_bounce_curve`) with dynamic bounce heights scaled to inter-note distances.
  - Creates an elongated glowing projectile bound to the path via a `CURVE` modifier (`FollowCurve`), keyframed at 30 FPS with linear interpolation.
  - Attaches a 24mm tracking camera via `COPY_LOCATION` and switches the viewport to `RENDERED` shading.
- **One-Click Copy & Workflow Guide** — Instant syntax-styled preview and clipboard copy inside the web UI.

---

## Project Structure

```text
blender-midi-visualizer/
├── index.html
├── package.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx                        # Drag-and-drop MIDI uploader, preview & copy UI
    ├── index.css                      # Tailwind CSS v4 styles
    └── utils/
        └── blenderScriptGenerator.ts  # MIDI parser & Blender Python (bpy) script generator
```

---

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) 18+
- [Blender](https://www.blender.org/) 4.0+ (for running the generated Python script)

### Run Locally

```bash
git clone https://github.com/musicwanjia/blender-midi-visualizer.git
cd blender-midi-visualizer
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## How to Use with Blender 4.0+

1. **Upload a MIDI File**: Drag and drop any `.mid` or `.midi` file into the web app.
2. **Copy the Generated Script**: Click **Copy Code** to copy the generated `blender_script.py`.
3. **Run in Blender**:
   - Open **Blender 4.0+** and switch to the **Scripting** workspace.
   - Click **New**, paste the script into the text editor, and click **Run Script** (`Alt + P`).
   - Switch to **Camera View** (`Numpad 0`) and press **Space** to preview the 3D bouncing-note animation.

### Configurable Script Parameters

At the top of the generated `blender_script.py`, you can tweak:

| Parameter | Default | Description |
| :--- | :---: | :--- |
| `BOUNCE_HEIGHT_FACTOR` | `0.8` | Vertical bounce arc multiplier between consecutive notes |
| `TRAIL_LENGTH` | `2.0` | Elongation factor of the glowing projectile |
| `FPS` | `30` | Animation frame rate |
| `TIME_SCALE` | `8.0` | Horizontal distance per second along the X-axis |
| `PITCH_SCALE` | `0.4` | Spatial offset per MIDI semitone along the Y-axis |

---

## Roadmap

- [ ] Multi-track / polyphonic chord visualization with per-track color palettes
- [ ] Real-time WebGL / Three.js preview directly in the browser before exporting to Blender
- [ ] Exportable `.py` file download and CLI batch converter for MIDI folders
- [ ] Support for Geometry Nodes particle trails and Eevee Next / Cycles presets
- [ ] Automated test suite for MIDI edge cases (tempo changes, overlapping notes, empty tracks)

---

## Contributing

Contributions, bug reports, and feature requests are welcome! Feel free to open an [issue](https://github.com/musicwanjia/blender-midi-visualizer/issues) or submit a pull request.

## License

Licensed under the [Apache License 2.0](LICENSE).
