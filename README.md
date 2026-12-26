# Jungle Smuggler: Eden Roc

FlashTown truck, real volcano roads of Eden Roc and Mountain View on the Big Island. Haul Fruity Puppy jars and fresh fruit through ohia and hapuu fern jungle, over cinder lanes, lava heaves and potholes. Drive smooth or the jars break.

Built on the Night Driver skeleton (ozone503-maker/night-driver): same title screen layout, SMOOTH and mode pills, wallet pill, crew line, thumb on top steering wheel, REV, BRAKE, GAS and SHIFT pads, 5 speed gearbox with auto shift and clean shift bonus. Ipo rides along in the crew line slot where Ruch sits in Night Driver.

Game loop: load 12 jars at FlashTown on Punahele Street, ship them from the Mountain View Post Office, pick up fruit at an Eden Roc stand, sell it at the Saturday farmers market at Hilo Coffee Mill, repeat. Payouts in KDU. Hard bumps crack jars and bruise fruit.

Views: HOOD (default, Night Driver style), CHASE, TOP. Minimap top right, tap it for the full map.

## World data

- Roads: 84 real roads from OpenStreetMap (Eden Roc lanes, Ohia Ave, Palainui Ave, Kahikopele St, South Kopua Rd, Volcano Rd HI 11, Mountain View streets), pulled Dec 25 2026. Roads © OpenStreetMap contributors, ODbL.
- Elevation: SRTM 30 m grid, about 300 m of drop from upper Eden Roc to Mountain View.
- Places: FlashTown (11-1827 Punahele St), Mountain View Post Office (18-1350 Volcano Rd), Hilo Coffee Mill farmers market (17-995 New Volcano Rd). The 6 fruit stands are game spots on real streets.
- About 760 post-and-pier homes with catchment tanks placed along the lanes.

## Files

- index.html: page, HUD, title screen (drop a poster at art/title-poster.webp and it shows behind the title)
- game.js: three.js scene, truck, cockpit, controls, jobs
- world.js: roads, elevation, terrain, jungle placement, truck physics (no DOM, runs in Node for tests)
- data.js: packed road and elevation data
- three.js 0.160.0 loads from jsdelivr

Keyboard: arrows or WASD, Space brakes, R reverse, E and Q shift, C view, M map, T back to road.

## Crew status board

- Claude Dec 25 2026: first build on the Night Driver skeleton with the real Eden Roc world. Tested headless (pedals, wheel, gearbox, cameras, map, deliveries), not yet on a phone GPU.
- [ ] Jessie phone playtest verdict
