# 2.5D

A standalone rooftop traversal game built with Three.js. Open index.html in a WebGL 2 browser. No server, signup or network connection is required.

Start in Studio to explore. Press V for Summit, a timed route through five gold rings. Follow the direction arrow. For a long jump, sprint toward the edge, jump, hold E, then release as you rise. Push into a wall to climb.

| Action | Controls |
| --- | --- |
| Move / sprint / walk | WASD / Shift / C |
| Jump / swing / dive | Space / hold E / Q |
| Look / zoom | Drag or arrows / scroll |
| Studio / Summit or retry | R / V or T |
| Pause / tips / fullscreen | Esc / H / F |
| Sound / time of day / style | M / N / B |

Touch controls include a left stick, drag to look, and action buttons. Standard gamepads support sticks, A to jump, B to dive, triggers to sprint and swing, bumpers to zoom, and Menu to pause.

## Loading

Progress represents weighted startup stages, including city creation, shader compilation and the first frame. Remaining time is an estimate based on elapsed work, not download bytes. The city uses instanced geometry and procedural textures. No analytics or player IDs.

## Development

The playable bundle is checked in. To change it, install Node.js, run npm install in this folder, edit main.js and run npm run build. Style and markup changes need no build.

An independent implementation inspired by [2.5D](https://25d.earthtojake.com/). The loading illustration and base markup come from the supplied HTML. The original game's code and stylesheet were absent. Three.js is distributed under the included MIT license.
