---
sidebar_position: 12.6
---

# MAVLink Tab

Use the MAVLink tab to connect to the flight controller over MAVLink, next to the MSP connection. You can check the MAVLink telemetry from a port or a telemetry radio, change the MAVLink and ground station settings, change the flight mode, fly guided from a map, and send the Flight Plan tab's mission over MAVLink.

:::danger Simulation only

Guided flight and missions use the autopilot. The autopilot is experimental. We test it only in simulation (SITL). Do not fly it on a real aircraft.

:::

MAVLink is the protocol that ground stations such as QGroundControl and Mission Planner use. The tab is a small ground station for Betaflight. It does not replace QGroundControl or Mission Planner.

![MAVLink tab connected to SITL, with the link, vehicle, control and telemetry panels](/img/betaflight_app_mavlink_connected.webp)

## When the Tab Shows

The tab shows only when **Expert Mode** is on.

- **Connected:** the tab shows when the firmware has a MAVLink build option, for example **TELEMETRY_MAVLINK**.
- **Not connected:** the tab shows. The MAVLink link does not need an MSP connection.

## Before You Start

The MAVLink link needs a port of its own. On a port that is shared with MSP, the flight controller sends MAVLink only while it is armed.

1. In the [Ports tab](/docs/wiki/app/ports-tab), set **MAVLink** telemetry on a free UART. Set the baud rate of the telemetry radio, for example 57600.
2. Connect a telemetry radio or a USB-serial adapter to that UART, or use SITL.

To fly guided or to start a mission from the tab, the firmware also needs remote arming and the GCS-loss failsafe. The **MAVLINK_GCS_CONTROL** build option turns on both, and the flight plan.

## Link

Enter a **Port or address** and click **Connect**. The MSP connection stays as it is.

| Address           | Use                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| A serial port     | A telemetry radio or a USB-serial adapter. Click **Add a serial port** and set the **Baud rate**.                   |
| `tcp://host:port` | Desktop and Android app only. A browser cannot open a TCP connection. For SITL, use `tcp://127.0.0.1:5762` (UART2). |
| `ws://host:port`  | All versions of the app, including the browser. Use a WebSocket bridge, for example `websockify`.                   |

While the link is open, the app sends a heartbeat each second as a ground station (GCS). The flight controller uses it for its GCS-loss failsafe.

- When the GCS-loss failsafe is on, the tab shows a warning. If the link drops, or you disconnect while flying, the flight controller does its **GCS-loss action**.
- When the flight controller is armed, the app asks before it disconnects.

## Vehicle

| Value                     | Description                                                                                           |
| ------------------------- | ----------------------------------------------------------------------------------------------------- |
| **Autopilot**             | **Betaflight**, or the ID of a different autopilot.                                                   |
| **Firmware version**      | From the flight controller.                                                                           |
| **System / component ID** | The MAVLink IDs of the flight controller.                                                             |
| **State**                 | The MAVLink system state, for example standby while disarmed.                                         |
| **Arming**                | **Armed** or **Disarmed**.                                                                            |
| **Parameter protocol**    | **Yes** when the firmware lets the tab read and change the settings over MAVLink.                     |
| Link counters             | Frames, checksum errors and bytes received. Checksum errors show a bad baud rate or a bad connection. |

If there is no heartbeat for more than 3 seconds, the tab shows that the vehicle is lost.

## Telemetry

- **Roll / pitch / yaw**, **Battery**, **GPS** (fix and satellites) and **Altitude / speed / heading / throttle**. A value that the flight controller does not have shows as **—**.
- **Message rates:** how often each message arrives, measured over the last second. To change the rates, use the stream rate settings below.
- **Messages from the flight controller:** the status texts that the flight controller sends.

## Control

The flight controller decides if it does a command. It refuses what its arming and safety checks do not allow. The tab shows the answer.

- **Flight mode:** the list of modes comes from the flight controller. Select a mode to change to it. While disarmed, the flight controller refuses a mode that blocks arming, for example **Alt Hold** or **RTL**.
- **Arm** and **Disarm:** the arming checks always apply. Remove the propellers on the bench. If you disarm in the air, the aircraft falls.
- **Return to launch:** starts GPS Rescue.

The app asks before each command.

## Guided Flight

Click the map, or enter a latitude and longitude, to select a target. The map shows the aircraft, home and the mission route.

![Armed and flying in Guided after Take off and Go to target](/img/betaflight_app_mavlink_flying.webp)

| Command              | Description                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------- |
| **Take off**         | Arms, climbs to **Altitude** and holds there.                                             |
| **Land**             | Lands where the aircraft is now.                                                          |
| **Go to target**     | Flies to the target and holds there.                                                      |
| **Orbit target**     | Flies to the target and circles it at **Orbit radius**.                                   |
| **Pause**            | Holds where the aircraft is now.                                                          |
| **Continue mission** | Continues a paused mission. The button shows only while a mission is paused.              |
| **Start mission**    | Starts the mission on the flight controller. The button shows only when it has a mission. |
| **Set speed**        | Sets the speed. **Default speed** goes back to the speed of the flight controller.        |

- **Altitude** is above the home point, so the flight controller needs a home fix. For **Go to target** and **Orbit target**, leave it empty to keep the current altitude.
- Leave **Speed** empty to use the default speed of the flight controller.

## Mission

The flight controller keeps one mission. The Flight Plan tab reads and writes it over MSP. The MAVLink tab reads and writes the same mission over MAVLink. Make the plan in the [Flight Plan tab](/docs/wiki/app/flight-plan-tab).

- **Read mission** reads the mission from the flight controller and shows its items.
- **Upload Flight Plan** replaces the mission on the flight controller with the plan from the Flight Plan tab. The flight controller does not change the mission while it flies it.
- **Clear mission** deletes the mission on the flight controller.

![A mission uploaded on the ground, with its route on the map and the waypoints that the flight controller did not keep](/img/betaflight_app_mavlink_mission.webp)

MAVLink cannot carry all waypoint types:

- MAVLink has no figure 8. The aircraft holds in place.
- MAVLink has no yaw rate limit. The app does not send **Yaw Rate Cap** waypoints.

After an upload, the app reads the mission back. It shows each waypoint that the flight controller did not keep, with the waypoint number from the Flight Plan tab. Firmware without the mission round trip changes ([betaflight/betaflight#16142](https://github.com/betaflight/betaflight/pull/16142)) does not keep the speed of each waypoint, and flies each **Fly Over** waypoint as **Fly By**.

If the mission on the flight controller changes after you read it, for example from the CLI or the Flight Plan tab, the tab shows a warning. Read the mission again. Firmware without [betaflight/betaflight#16142](https://github.com/betaflight/betaflight/pull/16142) has no mission ID. The tab then compares only the number of items, so it does not show a warning when a change keeps the same number of items. Read the mission again after you change it.

## Settings

The MAVLink and ground station settings of the flight controller. A change applies immediately. Click **Save** to keep it after a reboot. The flight controller does not save while it is armed.

- **Over MAVLink:** when the firmware has the parameter protocol, the tab reads the settings over the MAVLink link.
- **Over MSP:** with no MAVLink link, the tab reads the same settings over MSP, with their CLI names. Use this on the bench, when USB is MSP and MAVLink is on a UART or a radio.

| Group                           | Settings                                                                                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Ground station**              | Ground station system ID (0 uses the first one seen), GCS-loss timeout and GCS-loss action.                                                                                                      |
| **Autopilot**                   | Maximum velocity, maximum angle, hover throttle, landing altitude and descent rate, minimum navigation altitude, yaw mode, receiver-loss policy, maximum distance from home and geofence action. |
| **Waypoints**                   | Waypoint arrival radius, hold radius and orbit radius.                                                                                                                                           |
| **Telemetry stream rates (Hz)** | Extended status, RC channels, position, attitude, HUD, and battery and system. Do not set rates higher than the baud rate of the radio allows.                                                   |

`mavlink_min_txbuff` is not in the tab. Set it with the CLI.

## Test with SITL

1. Build and start SITL: `make TARGET=SITL`, then `./obj/main/betaflight_SITL.elf`. UART*n* is `tcp://127.0.0.1:576n`.
2. Connect the app over MSP to UART1. The desktop app connects to `tcp://127.0.0.1:5761`. A browser cannot open a TCP port. For the browser app, start `websockify 127.0.0.1:6761 127.0.0.1:5761` in a terminal and connect to `ws://127.0.0.1:6761`. Refer to [Connect the Betaflight App](/docs/development/autopilot/SITL_Autopilot_Testing_Gazebo#connect-the-betaflight-app).
3. In the CLI, enter `serial 1 512 115200 57600 115200 115200` and `save`. This sets MAVLink on UART2. On SITL, `save` and the **Save** button in the tab stop the SITL program. Start SITL again from the same directory, because SITL reads `eeprom.bin` from the current directory.
4. In the MAVLink tab, connect to `tcp://127.0.0.1:5762`. For the browser app, start `websockify 127.0.0.1:5862 127.0.0.1:5762` in a terminal and connect to `ws://127.0.0.1:5862`.

To fly guided and missions in SITL with Gazebo, refer to [Testing the Autopilot in SITL](/docs/development/autopilot/SITL_Autopilot_Testing_Gazebo).
