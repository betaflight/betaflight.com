# Betaflight App Screenshots

Captured on 4 December 2026 for the betaflight.com redesign. All images are dark theme, WebP at quality 82, taken with headless Chromium. No login, no personal data. Desktop images use a 1600x1000 viewport at device scale factor 2 (3200x2000). Mobile images use a 390x844 viewport at device scale factor 3 (1170x2532). No file exceeded 600 KB, so there are no `-1600.webp` variants.

## Sources

- App: hosted production build at https://app.betaflight.com, version 2026.12.1 (afd130c), unmodified.
- Firmware: Betaflight SITL built from `betaflight/master` at commit `d19c53149` (reports as 2027.6.0, MSP API 1.49). The SITL target normally compiles out OSD and CMS, so for these captures the local build also defined `USE_OSD`, `USE_OSD_SD`, `USE_OSD_HD`, `USE_MSP_DISPLAYPORT`, `USE_CMS` and `USE_OSD_OVER_MSP_DISPLAYPORT` in the SITL `target.h`. Nothing else was changed.
- Connection: the app talked to SITL over its WebSocket port override, with a local WebSocket to TCP bridge to the SITL MSP port.
- All flight controller data is simulated (SITL). Attitude, GPS and sensor feeds came from the firmware's SITL harness motion model. Receiver channels came from a script sending MSP RC frames. Battery, current and RSSI read zero because SITL has no ADC. "Board: SITL" and "MCU: SIMULATOR" are shown where the app reports the target.
- Craft configuration: craft name BETAFLIGHT, modes ARM, ANGLE, HORIZON, BEEPER and GPS RESCUE on AUX switches, OSD elements placed on a PAL canvas, PWM motor protocol (SITL does not support DShot), default PIDs, rates and filters.

## Files

| File                         | Shows                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `app-setup.webp`             | Setup tab, connected, 3D craft model, system, GPS and firmware info                              |
| `app-pid-tuning.webp`        | PID Tuning, PID Profile Settings sub-tab with sliders and PID table                              |
| `app-pid-rates.webp`         | PID Tuning, Rate Profile Settings sub-tab with rates preview and throttle curve                  |
| `app-pid-filters.webp`       | PID Tuning, Filter Settings sub-tab                                                              |
| `app-receiver.webp`          | Receiver tab with live channel bars (sticks moving), MSP receiver mode                           |
| `app-modes.webp`             | Modes tab with unused modes hidden; ANGLE active                                                 |
| `app-motors.webp`            | Motors tab, quad X mixer, motor sliders and gyro graph                                           |
| `app-osd.webp`               | OSD tab with elements placed on the preview                                                      |
| `app-configuration.webp`     | Configuration tab                                                                                |
| `app-presets.webp`           | Presets tab with the live preset list                                                            |
| `app-firmware-flasher.webp`  | Firmware Flasher, disconnected, SPEEDYBEEF405V5 selected with build options                      |
| `app-preflight.webp`         | Pre-Flight environment check for a manually entered location (Sydney Harbour), live weather      |
| `app-flight-plan.webp`       | Flight Plan, disconnected, five waypoints placed on the map with elevation profile               |
| `app-blackbox-graphs.webp`   | Blackbox Viewer with a SITL flight log loaded, showing a roll flick in the motor and gyro traces |
| `app-blackbox-spectrum.webp` | Blackbox Viewer with the spectrum analyser maximised (gyro roll)                                 |
| `app-setup-mobile.webp`      | Setup tab, mobile layout                                                                         |
| `app-receiver-mobile.webp`   | Receiver tab, mobile layout, live channel bars                                                   |
| `app-blackbox-mobile.webp`   | Blackbox Viewer, mobile layout, same log loaded                                                  |

## Blackbox log

The log is a real Betaflight blackbox log written by SITL (`blackbox_device = VIRTUAL`, `blackbox_sample_rate = 1/2`, 500 Hz). It records a 45 second simulated flight in ANGLE mode: the harness motion model closed the loop around Betaflight's own controllers while a script drove the sticks (throttle variation, punch-outs, roll, pitch and yaw sweeps and a series of roll flicks). The flight used `yaw_motors_reversed = ON` to match the harness motion model's yaw convention. The simulated gyro has only white noise and no motor vibration, so the spectrum shows little high-frequency content.

## Known quirks

- The status bar shows a CPU temperature of 32°F because SITL reports 0°C and the app defaults to imperial display for that field. Pre-Flight and Flight Plan also use the app's default imperial units.
- Desktop disconnected screenshots show "Betaflight SITL" on the connect button, because the app detected the running simulator.
