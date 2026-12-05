# HX711 Load Cell Setup

The HX711 measures a load cell through channel A at gain 128. Build Betaflight with `ENABLE_HX711=1` to make the [raw sample available through MSP](../../../development/MSP-Protocol-Reference-Dev.md#hx711-load-cell).

Connect the load cell to the HX711 module. Use a common ground between the module and flight controller. Connect the module's SCK and DOUT to two available flight controller GPIO pads. Use a module and supply with 3.3 V logic levels at the flight controller pins.

Run `resource` in the CLI to find the assigned functions and pin names. Choose unused pads or release the existing assignments first. On a CLRACINGF4 using USB for MSP, UART4 TX and RX are PA0 and PA1. To use these pads for the HX711, enter:

```text
resource SERIAL_TX 4 NONE
resource SERIAL_RX 4 NONE
resource HX711_SCK 1 A00
resource HX711_DOUT 1 A01
save
```

`save` stores the assignments and reboots the flight controller. Use the pin names from your own configuration on other boards. The HX711 module's RATE pin selects its conversion rate.
