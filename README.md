# Duskline

**[Play Duskline in your browser](https://staticquasar931.github.io/2.5D/)** · [Visit the original 2.5D by Earth to Jake](https://25d.earthtojake.com/)

How far can you get on a single swing? Sprint off a rooftop, catch a line and release as you rise. Let go early to skim the next roof or hold a little longer to clear a tower.

[![A red-scarfed runner swings above the sunset skyline in Duskline](duskline.jpg)](https://staticquasar931.github.io/2.5D/)

Duskline is a free, single-player rooftop swinging game for anyone who loves the momentum of web-swinging in *Marvel’s Spider-Man: Miles Morales*. It’s an independent game with no Marvel affiliation. No account, installation or analytics.

## Pick your route

- **Studio** gives you the city to explore at your own pace. Try climbing a tower, diving off the edge and catching yourself in a swing.
- **Summit** puts you on the clock. Press **V**, follow the arrow through five gold rings in order, then press **V** again to beat your time.

## Your first swing

Hold **W + Shift** to sprint. At the edge, tap **Space** and hold **E**. Release **E** on the upswing. If you come up short, keep moving into the wall to climb.

## Controls

| Action | Controls |
| --- | --- |
| Move / sprint / walk | WASD / Shift / C |
| Jump / swing / dive | Space / hold E / Q |
| Look / zoom | Drag or arrows / scroll |
| Studio / Summit or retry | R / V or T |
| Pause / tips / fullscreen | Esc / H / F |
| Sound / time of day / style | M / N / B |

Touch controls include a left stick, drag to look, and action buttons. Standard gamepads support sticks, A to jump, B to dive, triggers to sprint and swing, bumpers to zoom, and Menu to pause.

## Play offline

[Download the ZIP](https://github.com/StaticQuasar931/2.5D/archive/refs/heads/main.zip), extract it and open `index.html` in a browser with WebGL 2 enabled. Keep the extracted files together.

## Credits

**[Earth to Jake’s original 2.5D](https://25d.earthtojake.com/)** inspired Duskline’s rooftop movement and controls. The loading illustration and base HTML come from that site. The gameplay and styling were built independently.

The 3D renderer uses [Three.js](https://threejs.org/) under the [MIT license](THREE-LICENSE.txt).

## Development

The repository includes the playable bundle. To rebuild after editing `main.js`, install Node.js and run `npm install`, then `npm run build` in the repository folder. HTML and CSS changes need no build.

The loading screen estimates remaining time from completed startup stages, including city generation, shader compilation and the first frame.
