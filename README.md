# Firefighting Helicopter: WebGL Simulation

**Fly a firefighting helicopter around a 3D scene: take off from the fire station, scoop water at the lake and put out a burning forest. Built from scratch in WebGL.**

<p align="center">
  <img src="docs/media/hero.gif" width="800" alt="The helicopter takes off from the fire station, flies over the burning forest, drops water and lands back on the helipad">
  <br><sub>A full mission: take-off → water drop over the burning forest → automatic return and landing (1.5× speed)</sub>
</p>

## About

This was the final project of the **Computer Graphics (CG)** course at **FEUP (University of Porto)**, 2024/25.
Alexandre Costa and Teresa Mascarenhas built it as a pair between March and May 2025.

The whole scene is drawn with the course's thin WebGL framework (CGF). There is no game engine and no
imported 3D model. Every mesh is built by hand from vertices, normals and texture coordinates: the
helicopter, the trees, the flames, the building and the sky dome. On top of the geometry we added GLSL shaders,
a particle system for the water, a state machine for the helicopter and a scripted cinematic camera.

## Features

- **Playable helicopter.** It accelerates, banks and turns with momentum. When it takes off it climbs to cruising
  altitude and lowers a water bucket on cables. It flies back and lands on the helipad by itself.
- **Water mission.** Fill the bucket at the lake, fly over the forest and tip the bucket. Falling water droplets
  put out the fire.
- **Procedural forest.** A grid of trees with random sizes, positions and textures, plus flowers. A configurable
  percentage of the trees is on fire.
- **Shader effects.** Animated flames bend and change colour (vertex and fragment shaders). A mask-driven terrain
  shader turns part of the ground plane into a rippling lake.
- **Parametric fire station.** Width, number of floors, windows per floor and style (copper, salmon or brick) can
  be changed live. The helipad shows *H*, *UP* or *DOWN* depending on the manoeuvre, and its lights blink.
- **Cinematic mode.** A scripted sequence of 10 camera shots with eased transitions tells the whole mission
  with on-screen captions (61 s).
- **Live tuning.** dat.GUI panels control speeds, bucket height, number of rotor blades, cable count,
  cruising height and scene visibility.

### Controls

| Key | Action |
| --- | --- |
| `W` / `S` | Accelerate / brake (and reverse) |
| `A` / `D` | Turn left / right |
| `P` | Take off (from the helipad, or from the lake after filling the bucket) |
| `L` | Over the lake with an empty bucket: descend to collect water. Elsewhere: fly back and land on the helipad |
| `O` | Drop water (over the forest, with a full bucket) |
| `R` | Reset the helicopter to the helipad |
| `C` | Start / stop cinematic mode |
| Mouse | Orbit, pan and zoom the camera |

## Gallery

<table>
  <tr>
    <td><img src="docs/media/screenshots/01-mission-overview.png" alt="Mission overview"></td>
    <td><img src="docs/media/screenshots/02-water-drop.png" alt="Water drop"></td>
    <td><img src="docs/media/screenshots/03-helicopter-takeoff.png" alt="Helicopter taking off"></td>
  </tr>
  <tr>
    <td align="center"><sub>Mission overview</sub></td>
    <td align="center"><sub>Water drop over the burning trees</sub></td>
    <td align="center"><sub>Take-off: the helipad switches to "UP"</sub></td>
  </tr>
  <tr>
    <td><img src="docs/media/screenshots/04-forest-fire.png" alt="Forest fire"></td>
    <td><img src="docs/media/screenshots/05-lake.png" alt="Lake"></td>
    <td><img src="docs/media/screenshots/07-cinematic-mode.png" alt="Cinematic mode"></td>
  </tr>
  <tr>
    <td align="center"><sub>Shader-animated flames</sub></td>
    <td align="center"><sub>Lake drawn by the terrain shader</sub></td>
    <td align="center"><sub>Cinematic mode</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/media/screenshots/06-building-styles.png" alt="Building styles"></td>
    <td><img src="docs/media/screenshots/08-controls-gui.png" alt="GUI"></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>Parametric fire station: style, floors, width, windows</sub></td>
    <td align="center"><sub>dat.GUI controls and key help</sub></td>
  </tr>
</table>

Clips: [chase-cam mission (23 s)](docs/media/clips/mission-chase-cam.mp4) ·
[full cinematic mode (61 s)](docs/media/clips/cinematic-mode.mp4)

## Tech stack and technical highlights

**JavaScript (ES modules) · WebGL 2 · GLSL · CGF (course framework on top of WebGL and gl-matrix) · dat.GUI**

- **Hand-built geometry.** Each primitive (sphere, cone, cylinder, frustum, pyramid, hexagon and more) generates its own
  vertex, normal, index and UV buffers. Complex objects are hierarchies of these primitives, placed with the
  matrix stack.
- **Helicopter state machine.** The helicopter moves between `LANDED → TAKING_OFF → CRUISING → LANDING → WATER_LOADING`.
  Movement is integrated with frame time, tilts smoothly in the direction of acceleration and is clamped to world
  bounds. When it returns it turns towards the helipad, flies there, lines up and descends. The bucket cable
  lengthens during take-off and shortens during landing.
- **Water particles.** Tipping the bucket starts a short emission of droplets. Each droplet inherits part of the
  helicopter's velocity, falls under gravity, bounces off the ground and fades out.
- **GLSL shaders.**
  - `fire.vert` / `fire.frag`: three layered sine waves, weighted by height, make each flame sway more at
    the tip. A time-varying red → orange → yellow ramp with noise colours it.
  - `terrain.vert` / `terrain.frag`: a mask texture splits the ground plane into grass and water. The vertices
    and texture coordinates in the water area are animated to make waves.
- **Cinematic camera.** A list of keyframed shots, each with a duration, easing function, position and fixed or
  dynamic target. Each shot can also have `onEnter` hooks that drive the scene, such as starting the take-off or
  dropping water.

<p align="center">
  <img src="docs/media/diagrams/heli-state-machine.svg" width="760" alt="Helicopter state machine">
</p>

## Project structure

<p align="center">
  <img src="docs/media/diagrams/architecture.svg" width="860" alt="Architecture: MyScene owns the scene objects; MyInterface drives it through the GUI and keyboard">
</p>

```
project/
├── main.js                  # boots CGFapplication with MyScene + MyInterface
├── MyScene.js               # scene setup, update loop, input handling, rendering
├── MyInterface.js           # dat.GUI folders + keyboard state
├── CinematicController.js   # scripted camera sequence
├── objects/                 # composite objects (MyHeli, MyForest, MyBuilding, MyFire, ...)
├── figures/                 # geometric primitives (MySphere, MyCone, MyFrustum, ...)
├── shaders/                 # fire.* and terrain.* GLSL shaders
└── images/, textures/       # textures and panorama
lib/                         # CGF framework + dat.GUI (provided by the course)
```

The repository also holds the course's weekly lab assignments (`tp1`–`tp5`). Those are separate exercises and
not part of this project.

## Build and run

You don't need to build anything. The project is static HTML and JavaScript, but ES modules and textures must be
loaded over HTTP, so open it through a local web server rather than `file://`:

```bash
git clone https://github.com/alexandre2004costa/Computa-o-Gr-fica.git
cd Computa-o-Gr-fica
python3 -m http.server 8080
# open http://localhost:8080/project/
```

Any modern browser with WebGL works (tested in Chrome on macOS).

### Known issues

- **Collecting water at the lake does not finish.** A late fix (`MIN_HEIGHT = 3` in
  `MyHeli.constrainHelicopter`) stops the helicopter from going below the height that `descendOverLake` waits for.
  After pressing `L` over the lake it hovers instead of filling the bucket. The water drop itself works, and
  cinematic mode shows the whole loop. For the recorded mission above, the bucket was pre-filled in the same way
  cinematic mode does it.
- `images/waterMap.jpg` and `images/fireGradient.png` are referenced but were never committed. The scene renders
  without them.

## Credits

| Who | Main contributions |
| --- | --- |
| **Alexandre Costa** | Helicopter: model, rotors, cabin, landing gear, bucket and cables; flight physics and tilt; state machine with automatic helipad landing; water-drop animation and droplet particles; helipad textures and blinking lights; panorama; helicopter GUI controls |
| **Teresa Mascarenhas** | Fire station building; forest, trees and flowers; fire geometry and fire shader; lake and terrain shader; camera limits; cinematic mode |

Built on **CGF** and the base code provided by the FEUP CG teaching staff. Our use of AI tools during development
is described in [`project/USEOFAI.md`](project/USEOFAI.md).

## Links

- **Live demo:** https://alexandre2004costa.github.io/Computa-o-Gr-fica/project/
- **Clips:** [mission (chase cam)](docs/media/clips/mission-chase-cam.mp4) · [cinematic mode](docs/media/clips/cinematic-mode.mp4)
- **Original course submission notes:** [`project/README.md`](project/README.md)
