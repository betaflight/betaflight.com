# Flying With QGroundControl

You can fly a multirotor from a MAVLink ground station over one MAVLink radio link. You do not need an RC transmitter. The ground station arms the quad, sends the take-off, go-to, mission and land commands, and can send sticks from a virtual or USB joystick. The flight controller sends telemetry back on the same link.

This guide uses [QGroundControl](https://qgroundcontrol.com) for the telemetry, the parameters, arming and the joystick. QGroundControl does not show the take-off, go-to, orbit, pause and land buttons for Betaflight yet, so this guide uses [MAVProxy](https://ardupilot.org/mavproxy/) to send those commands.

:::danger Simulation only

GCS control is experimental. We test it only in simulation (SITL). The take-off, go-to, orbit, mission and land commands use the [autopilot](/docs/wiki/guides/current/Flight-Plan-and-Autopilot), which is for simulation only. Do not use them on a real aircraft. You can bench test the link, the parameters and arming with the propellers removed.

:::

## Requirements

- Firmware 2027.6 or later, built with the **MAVLink GCS Control** build option (`MAVLINK_GCS_CONTROL`). Refer to [Build Options](/docs/wiki/guides/current/Build-Options). This option adds:
  - the flight plan, with GPS, altitude hold and position hold;
  - the MAVLink receiver protocol and MAVLink telemetry;
  - arming from the ground station;
  - the GCS-loss failsafe.
- A MAVLink radio link. Refer to [Radio Links](#radio-links).
- A GPS with a 3D fix, a calibrated accelerometer and, strongly recommended, a magnetometer.
- A correct hover throttle (`ap_hover_throttle`). Refer to [Position Hold](/docs/wiki/guides/current/Position-Hold-2025-12).
- Altitude hold and position hold that work correctly. The ground station commands use the same controllers as the [Flight Plan and Autopilot](/docs/wiki/guides/current/Flight-Plan-and-Autopilot).

The build option needs approximately 75 KB of flash. On an MCU with 512 KB of flash, select only the other options that you need.

## Set Up the Flight Controller

1. Connect the radio to a free UART.
2. In the **Ports** tab, turn on **Serial RX** for that UART. Do not select a telemetry output. MAVLink telemetry uses the receiver port automatically.
3. In the **Receiver** tab, set the receiver mode to **Serial** and the provider to **MAVLINK**.
4. Set the baud rate for your radio. The default is 460800, which is correct for ExpressLRS. For a different radio, add a MAVLink telemetry slot on the same UART with the baud rate of the radio. For example, for a SiK radio at 57600 on UART 2:

   ```
   set telemetry_1_protocol = MAVLINK
   set telemetry_1_uart = UART2
   set telemetry_1_baud = 57600
   save
   ```

5. Set the GCS failsafe. Refer to [GCS Failsafe](#gcs-failsafe).
6. Set the stream rates for your link. Refer to [Radio Links](#radio-links).

You do not need an ARM switch. If you have an ARM switch, keep it off. A remote arm stays armed while the switch stays off. If you turn the switch on and then off, the quad disarms.

## Radio Links

The flight controller sends telemetry streams at the rates in the `mavlink_*_rate` settings. Each rate is in Hz. The default rates use approximately 430 B/s. This is correct for ExpressLRS at 250 Hz.

When the radio sends `RADIO_STATUS`, the flight controller stops the streams while the free buffer of the radio is at or below `mavlink_min_txbuff` (default 35%). It continues to send replies to commands. If the radio stops sending `RADIO_STATUS` for 5 seconds, the flight controller sends the streams at their normal rates again.

| Setting                   | Messages                                          | Low (default) | Medium  | High     |
| ------------------------- | ------------------------------------------------- | ------------- | ------- | -------- |
| `mavlink_ext_status_rate` | `SYS_STATUS`, `SYSTEM_TIME`, `EXTENDED_SYS_STATE` | 1             | 2       | 2        |
| `mavlink_rc_chan_rate`    | `RC_CHANNELS_RAW`                                 | 1             | 1       | 2        |
| `mavlink_pos_rate`        | `GPS_RAW_INT`, `GLOBAL_POSITION_INT`              | 1             | 3       | 4        |
| `mavlink_extra1_rate`     | `ATTITUDE`                                        | 2             | 5       | 6        |
| `mavlink_extra2_rate`     | `VFR_HUD`                                         | 1             | 2       | 4        |
| `mavlink_extra3_rate`     | `BATTERY_STATUS`                                  | 1             | 1       | 1        |
| Approximate total         |                                                   | 430 B/s       | 870 B/s | 1100 B/s |

`HEARTBEAT` and `MISSION_CURRENT` always go at 1 Hz. `HOME_POSITION` and `GPS_GLOBAL_ORIGIN` go every 5 seconds after the home position is set.

| Radio link               | Usable downlink (approximate) | Rates         |
| ------------------------ | ----------------------------- | ------------- |
| ExpressLRS 250 Hz        | 550 B/s                       | Low (default) |
| ExpressLRS 500 Hz        | 1100 B/s                      | Medium        |
| ExpressLRS 333 Hz Full   | 1470 B/s                      | High          |
| mLRS 19 Hz               | 1200 B/s                      | Medium        |
| mLRS 31 Hz or 50 Hz      | 2000 B/s or more              | High          |
| SiK or RFD900 at 64 kbps | 3000 B/s or more              | High          |

To set the medium rates in the CLI:

```
set mavlink_ext_status_rate = 2
set mavlink_rc_chan_rate = 1
set mavlink_pos_rate = 3
set mavlink_extra1_rate = 5
set mavlink_extra2_rate = 2
set mavlink_extra3_rate = 1
save
```

QGroundControl can also change the rates. They are the `SR_` parameters. Refer to [Parameters](#parameters).

### ExpressLRS

Put the receiver and the transmitter module in MAVLink mode, and connect QGroundControl through the Backpack or the TX module. Refer to the [ExpressLRS MAVLink guide](https://www.expresslrs.org/software/mavlink/) and to [MAVLink and ELRS](/docs/wiki/guides/current/MAVLinkELRS). ExpressLRS sends `RADIO_STATUS` approximately 90 times each second.

### mLRS

Set the mLRS receiver to send `RADIO_STATUS`. Refer to the [mLRS documentation](https://github.com/olliw42/mLRS).

### SiK and RFD900

Use the default MAVLink framing. The radio sends `RADIO_STATUS` once each second.

## Connect QGroundControl

1. Power the quad. Connect QGroundControl to the radio.
2. QGroundControl loads the parameters in a few seconds. Then it shows the **Arm** button.
3. Make sure that QGroundControl shows a 3D GPS fix and the home position.

The flight controller locks to the first ground station that sends a heartbeat. To use a specific ground station, set `mavlink_gcs_sysid` to its MAVLink system ID. The default 0 locks to the first one.

## Stick Input

The flight controller accepts sticks from the ground station in two ways:

- `RC_CHANNELS_OVERRIDE`, for example from a ground station that forwards a transmitter.
- `MANUAL_CONTROL`, for example from the QGroundControl virtual joystick or a USB joystick.

If both are present, `RC_CHANNELS_OVERRIDE` is used. A source that sends nothing for 500 ms is not used.

When no source sends sticks, the flight controller makes neutral sticks with low throttle, but only when:

- QGroundControl sends heartbeats, and
- the quad is disarmed, or it is in ALT HOLD, POS HOLD, AUTOPILOT or GPS RESCUE.

If QGroundControl stops while the quad flies on these neutral sticks, the neutral sticks continue until the GCS failsafe starts. This does not apply when `mavlink_gcs_fs_action` is `OFF`. Refer to [GCS Failsafe](#gcs-failsafe).

In ANGLE, HORIZON and ACRO the quad needs a stick source. Without one, the ground station cannot arm the quad in these modes, and the flight controller sends "Arming denied: no stick input". To take off on QGroundControl alone, send the take-off command, which arms the quad. Refer to [Fly](#fly). If the sticks stop in these modes in flight, the receiver failsafe starts.

:::note

The QGroundControl virtual joystick centres the throttle by default. A centred throttle prevents arming. In QGroundControl, turn off the auto-centre of the virtual joystick throttle.

:::

## Send Commands With MAVProxy

MAVProxy connects to the radio and forwards the link to QGroundControl, so you can use the two together.

1. Install MAVProxy. Refer to the [MAVProxy installation guide](https://ardupilot.org/mavproxy/docs/getting_started/download_and_installation.html).
2. Disconnect QGroundControl from the radio.
3. Start MAVProxy on the port of the radio. For example, for a SiK radio on `/dev/ttyUSB0` at 57600:

   ```
   mavproxy.py --master=/dev/ttyUSB0 --baudrate=57600 --heartbeat-rate=0 --nowait --out=udp:127.0.0.1:14550
   ```

4. QGroundControl connects automatically on UDP port 14550.
5. Type the commands in the MAVProxy console.

`--heartbeat-rate=0` and `--nowait` stop all the MAVProxy heartbeats, including the one that MAVProxy sends when it starts. The flight controller tells ground stations apart by system ID only, and MAVProxy uses 255, the same as QGroundControl. Without `--heartbeat-rate=0`, MAVProxy keeps the GCS failsafe from starting when QGroundControl stops. Without `--nowait`, the flight controller can lock to MAVProxy before QGroundControl connects. Then it ignores a QGroundControl that uses a different system ID. MAVProxy still forwards the QGroundControl heartbeats.

If QGroundControl uses a system ID other than 255, add `--source-system=<ID>` with the QGroundControl system ID to the MAVProxy command. The flight controller stops a failsafe only for a command from the ground station that it locked to. A command from a different system ID does not stop the failsafe.

### In SITL

Build SITL and start it with a simulator. Refer to [Testing the Autopilot in SITL](/docs/development/autopilot/SITL_Autopilot_Testing_Gazebo). The SITL target includes everything that the build option adds. Each simulated UART is a TCP port: UART*n* is TCP 5760+_n_.

1. In the CLI on UART1 (TCP 5761), set UART2 as the MAVLink receiver:

   ```
   feature -RX_UDP
   feature RX_SERIAL
   set rx_uart = UART2
   set serialrx_provider = MAVLINK
   save
   ```

2. SITL stops after `save`. Start it again from the same directory, so that it reads `eeprom.bin`.
3. Start MAVProxy on UART2 (TCP 5762):

   ```
   mavproxy.py --master=tcp:127.0.0.1:5762 --heartbeat-rate=0 --nowait --out=udp:127.0.0.1:14550
   ```

4. QGroundControl connects automatically on UDP port 14550.

| Action                           | MAVProxy command                                                                   |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| Arm (needs a stick source)       | `arm throttle`                                                                     |
| Change the flight mode           | `long DO_SET_MODE 1 <mode>`                                                        |
| Take off to 10 m above home      | `command_int GLOBAL_RELATIVE_ALT NAV_TAKEOFF 0 0 0 0 0 0 2147483647 2147483647 10` |
| Go to a point at 20 m above home | `command_int GLOBAL_RELATIVE_ALT DO_REPOSITION 0 0 -1 1 0 nan <lat> <lon> 20`      |
| Pause, continue a mission        | `pause`, `resume`                                                                  |
| Set the speed to 5 m/s           | `setspeed 5`                                                                       |
| Land here                        | `command_int GLOBAL_RELATIVE_ALT NAV_LAND 0 0 0 0 0 0 2147483647 2147483647 nan`   |
| Return to home                   | `long NAV_RETURN_TO_LAUNCH`                                                        |
| Disarm                           | `disarm`                                                                           |

`<mode>` is the number in [Flight Modes](#flight-modes). MAVProxy shows the mode with an ArduPilot name, which is not the Betaflight mode.

`<lat>` and `<lon>` are in degrees multiplied by 10<sup>7</sup>. For example, 51.5007° is `515007000`. The value 2147483647 means "no position", so the quad uses its current position.

Do not use the MAVProxy `takeoff` command. The flight controller reads its altitude as above mean sea level, so a small value is below the quad and the flight controller refuses it.

## Fly

1. Send a take-off command with a target altitude. The flight controller arms the quad, if all arming checks pass, the same as with a transmitter. When the position is ready, the quad climbs in place and then holds its position.
2. Fly with the commands in the table below.
3. Send a land command or RTL. When the quad lands, it disarms.

With a stick source, you can also arm first from QGroundControl or MAVProxy, then take off. You cannot select ALT HOLD, POS HOLD or AUTOPILOT while the quad is disarmed. If you select ALT HOLD or POS HOLD on the ground, the quad self-levels until you raise the throttle.

| Command                               | What the quad does                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NAV_TAKEOFF`                         | Climbs in place to the altitude, then holds. The quad must be on the ground, with a GPS fix that can set the home position. If the quad is disarmed, the command arms it, and the climb starts when the position is ready. If the position is not ready in 5 seconds, the quad disarms and the flight controller sends "Takeoff aborted: no position". The altitude must be at least 1 m above the current altitude. |
| `DO_REPOSITION`                       | Flies to the point and holds there (go to). With no altitude, it keeps its altitude. Parameter 1 sets the speed.                                                                                                                                                                                                                                                                                                     |
| `DO_ORBIT`                            | Flies a circle around the point. Parameter 1 is the radius. Parameter 4 is the number of turns (0 is no limit).                                                                                                                                                                                                                                                                                                      |
| `DO_PAUSE_CONTINUE`                   | 0 stops and holds at the current position. 1 continues the mission from the waypoint where it stopped.                                                                                                                                                                                                                                                                                                               |
| `MISSION_START`                       | Starts the uploaded mission. Parameter 1 is the first item. On the ground, the mission must start with a take-off item, and the command arms the quad as `NAV_TAKEOFF` does.                                                                                                                                                                                                                                         |
| `DO_CHANGE_SPEED`                     | Parameter 2 sets the speed in m/s for the current leg and the legs after it.                                                                                                                                                                                                                                                                                                                                         |
| `NAV_LAND`                            | Lands at the point, or here if there is no point, then disarms.                                                                                                                                                                                                                                                                                                                                                      |
| `NAV_RETURN_TO_LAUNCH`                | Flies home with GPS rescue.                                                                                                                                                                                                                                                                                                                                                                                          |
| `DO_SET_MODE`, `DO_SET_STANDARD_MODE` | Changes the flight mode. Refer to [Flight Modes](#flight-modes).                                                                                                                                                                                                                                                                                                                                                     |
| `COMPONENT_ARM_DISARM`                | Arms or disarms. Arming needs a stick source. Param 2 = 21196 disarms immediately, also in flight.                                                                                                                                                                                                                                                                                                                   |

All altitudes are above mean sea level (AMSL) inside the flight controller. A command in a frame relative to home is changed to AMSL with the home altitude.

A mission that you upload from QGroundControl becomes the flight plan. Refer to [MAVLink Missions](/docs/wiki/guides/current/Flight-Plan-and-Autopilot#mavlink-missions). If you pause a mission, or change mode during a mission, the mission continues from the same waypoint when you resume it.

### Flight Modes

| Mode      | Number | Selectable | Notes                                                       |
| --------- | ------ | ---------- | ----------------------------------------------------------- |
| Acro      | 0      | Yes        | Needs a stick source.                                       |
| Angle     | 1      | Yes        | Needs a stick source.                                       |
| Horizon   | 2      | Yes        | Needs a stick source.                                       |
| Alt Hold  | 3      | Yes        | On the ground, self-levels until the throttle is raised.    |
| Pos Hold  | 4      | Yes        | On the ground, self-levels until the throttle is raised.    |
| Autopilot | 5      | Yes        | Flies the mission.                                          |
| RTL       | 6      | Yes        | GPS rescue.                                                 |
| Failsafe  | 7      | No         | Shows that a failsafe is active.                            |
| Guided    | 8      | Yes        | Holds at the current position until the next go-to command. |
| Takeoff   | 9      | No         | Only the take-off command starts it.                        |
| Land      | 10     | Yes        | Lands at the current position.                              |

## GCS Failsafe

The GCS failsafe starts when the quad is armed and QGroundControl stops sending heartbeats. It does not start before the first heartbeat.

| Setting                  | Default | Description                                                             |
| ------------------------ | ------- | ----------------------------------------------------------------------- |
| `mavlink_gcs_fs_action`  | `OFF`   | `OFF`, `AUTO-LAND` or `GPS-RESCUE`.                                     |
| `mavlink_gcs_fs_timeout` | 5       | Time in seconds with no heartbeat before the failsafe starts (1 to 60). |

:::warning

The default action is `OFF`. Set an action before you fly.

:::

With `AUTO-LAND` in altitude hold, the quad slows to `ap_landing_descent_rate` below 10 m.

To stop the failsafe, connect the ground station again and change the flight mode, or send a go-to, pause, land, RTL or mission start command. QGroundControl cannot send these commands yet, so send them from MAVProxy. Refer to [Limits](#limits). If a transmitter sends sticks on the same link, for example ExpressLRS in MAVLink mode, you can also move the sticks, the same as for a receiver failsafe.

When the radio link fails, the result depends on the stick source:

- No stick source (you fly on QGroundControl alone): the heartbeats stop with the link, and the GCS failsafe starts after `mavlink_gcs_fs_timeout`. With `OFF`, the neutral sticks stop 3 seconds after the last heartbeat, and the receiver failsafe starts.
- A transmitter or joystick sends sticks on the same link: the sticks stop with the link, and the receiver failsafe starts.

In AUTOPILOT, `ap_rx_loss_policy` applies first, for the GCS failsafe and for the receiver failsafe:

- `DISABLE` (default): the failsafe action applies.
- `CONTINUE`: the quad continues the mission, whatever `mavlink_gcs_fs_action` is. When the mission ends or stops, the failsafe action applies. With `GPS-RESCUE`, the quad lands at its current position instead.
- `LAND`: the quad lands at its current position.

The failsafe action depends on which failsafe starts. The GCS failsafe uses `mavlink_gcs_fs_action`. The receiver failsafe uses `failsafe_procedure`, also when `mavlink_gcs_fs_action` is not `OFF`. If the sticks stop before the GCS failsafe starts, the receiver failsafe starts and `failsafe_procedure` applies.

## Parameters

QGroundControl shows a short list of parameters. Each one is a CLI setting.

| Parameter                                                                                                    | CLI setting                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GCS_SYSID`, `GCS_FS_TIMEOUT`, `GCS_FS_ACTION`                                                               | `mavlink_gcs_sysid`, `mavlink_gcs_fs_timeout`, `mavlink_gcs_fs_action`                                                                             |
| `AP_MAX_VEL`, `AP_MAX_ANGLE`, `AP_HOVER_THR`, `AP_LAND_ALT`, `AP_LAND_RATE`, `AP_MIN_NAV_ALT`, `AP_YAW_MODE` | `ap_max_velocity`, `ap_max_angle`, `ap_hover_throttle`, `ap_landing_altitude_m`, `ap_landing_descent_rate`, `ap_min_nav_altitude_m`, `ap_yaw_mode` |
| `AP_RX_LOSS`, `AP_MAX_DIST`, `AP_FENCE_ACTION`                                                               | `ap_rx_loss_policy`, `ap_max_distance_from_home`, `ap_geofence_action`                                                                             |
| `WP_RADIUS`, `WP_HOLD_RADIUS`, `WP_ORBIT_RADIUS`                                                             | `ap_waypoint_arrival_radius`, `ap_waypoint_hold_radius`, `ap_hold_orbit_radius`                                                                    |
| `SR_EXT_STAT`, `SR_RC_CHAN`, `SR_POS`, `SR_EXTRA1`, `SR_EXTRA2`, `SR_EXTRA3`                                 | `mavlink_ext_status_rate`, `mavlink_rc_chan_rate`, `mavlink_pos_rate`, `mavlink_extra1_rate`, `mavlink_extra2_rate`, `mavlink_extra3_rate`         |

A change from QGroundControl goes into RAM only. To keep it after a power cycle, save the configuration while disarmed: send `PREFLIGHT_STORAGE` with parameter 1 = 1, or type `save` in the CLI. A reboot without a save loses the change.

## Limits

- QGroundControl does not have a Betaflight vehicle type yet. It shows Betaflight as a generic vehicle. It does not show the flight mode menu or the take-off, go-to, orbit, pause and land buttons. Use MAVProxy for these commands. Refer to [Send Commands With MAVProxy](#send-commands-with-mavproxy).
- Take-off, go-to, orbit, pause and land are for multirotors only.
- The flight controller does not use geofence items from a mission.
- The RSSI from `RADIO_STATUS` is correct for ExpressLRS. Other radios can show an incorrect RSSI.
