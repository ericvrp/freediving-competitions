"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const MAX_DISPLAYED_OXIMETER_SAMPLES = 50;

// https://www.alexwhittemore.com/reverse-engineering-cheap-ble-devices/

// type OximeterSample = {
//   timestamp: number;
//   data: any;
// };

export default function OximeterPage() {
  const [oximeterSamples, setOximeterSamples] = useState<Array<string>>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [device, setDevice] = useState<BluetoothDevice | null>(null);

  const connectToOximeter = async () => {
    try {
      setIsConnecting(true);
      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { services: ["cdeacb80-5235-4c07-8846-93a37ee6b86d"] }, // Standard Pulse Oximeter Service
          // { services: ["00001822-0000-1000-8000-00805f9b34fb"] }, // Standard Health Thermometer Service
        ],
        optionalServices: ["battery_service"],
      });

      setDevice(device);
      device.addEventListener("gattserverdisconnected", handleDisconnection);

      const server = await device.gatt?.connect();
      if (!server) {
        alert("Failed to connect to GATT server");
        return;
      }

      // Get the Pulse Oximeter service
      const service = await server.getPrimaryService(
        "cdeacb80-5235-4c07-8846-93a37ee6b86d"
      );
      const characteristic = await service.getCharacteristic(
        "cdeacb81-5235-4c07-8846-93a37ee6b86d"
      );

      // Enable notifications
      await characteristic.startNotifications();
      characteristic.addEventListener(
        "characteristicvaluechanged",
        handleOximeterData
      );

      setOximeterSamples([]);
      console.log("Connected to oximeter");
    } catch (error) {
      alert((error as any).message);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleOximeterData = (event: any) => {
    const dataView = new DataView(event.target.value.buffer);
    // if (dataView.getUint8(0) != 129) return; // not the data we are interested in

    let s = new Date().toLocaleString() + " -> ";
    for (let i = 0; i < dataView.byteLength; i++) {
      s += dataView.getUint8(i).toString().padStart(3, " ");
      if (i < dataView.byteLength - 1) s += " | ";
    }

    // const spo2 = dataView.getUint8(2);
    // const hr = dataView.getUint8(1);
    // const pi = dataView.getUint8(3) / 10;
    // if (spo2 <= 0 || spo2 > 100 || hr <= 10 || hr > 200 || pi <= 0) return; // not a correct sample (yet)

    // s += `SpO2=${spo2.toString().padStart(3, " ")}%`;
    // s += ` | HR=${hr.toString().padStart(3, " ")}`;
    // s += ` | PI=${pi.toFixed(1)}`;

    setOximeterSamples((prev) => [s, ...prev]);
    return;

    // Parse the data according to the oximeter's data format
    // This is a basic example - adjust based on your specific oximeter's data format
    // console.log(dataView);
    // const data = {
    //   spO2: dataView.getUint8(1),
    //   pulseRate: dataView.getUint8(2),
    //   perfusionIndex: dataView.getFloat32(3, true),
    // };

    // setOximeterSamples((prev) => [{ timestamp: Date.now(), data }, ...prev]);
  };

  const handleDisconnection = () => {
    // alert("Oximeter disconnected");
    setDevice(null);
  };

  const disconnect = async () => {
    if (device?.gatt?.connected) {
      await device.gatt.disconnect();
    }
    setDevice(null);
  };

  const latestOximeterSamples = oximeterSamples.slice(
    0,
    MAX_DISPLAYED_OXIMETER_SAMPLES
  );

  return (
    <div className="p-4 space-y-4">
      {/* <h1 className="text-2xl font-bold">Oximeter</h1> */}

      <div className="space-x-2">
        {!device ? (
          <Button onClick={connectToOximeter} disabled={isConnecting}>
            {isConnecting ? "Connecting..." : "Connect to Oximeter"}
          </Button>
        ) : (
          <Button onClick={disconnect} variant="destructive">
            Disconnect
          </Button>
        )}
      </div>

      {oximeterSamples.length > 0 && (
        <div className="border rounded p-4 bg-muted/50">
          {/* <h2 className="text-lg font-semibold mb-2">Samples</h2> */}
          <pre className="whitespace-pre-wrap text-sm">
            {JSON.stringify(latestOximeterSamples, null, 2)
              .slice(2, -2)
              .replaceAll('"', "")
              .replaceAll(",", "")}
          </pre>
        </div>
      )}
    </div>
  );
}
