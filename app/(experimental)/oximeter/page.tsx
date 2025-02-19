"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const MAX_DISPLAYED_OXIMETER_SAMPLES = 100;

//  type OximeterSample = {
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
      if (!server) throw new Error("Failed to connect to GATT server");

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

      console.log("Connected to oximeter");
    } catch (error) {
      console.error("Error connecting to oximeter:", error);
      console.error("Failed to connect to oximeter");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleOximeterData = (event: any) => {
    const value = event.target.value;
    // console.log(event);
    const dataView = new DataView(value.buffer);
    if (dataView.byteLength !== 11) return;

    let s = "";
    for (let i = 0; i < dataView.byteLength; i++) {
      s += dataView.getUint8(i).toString().padStart(3, " ");
      if (i < dataView.byteLength - 1) s += " | ";
    }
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
    console.error("Oximeter disconnected");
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
      <h1 className="text-2xl font-bold">Oximeter</h1>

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

      <div className="border rounded p-4 bg-muted/50">
        {/* <h2 className="text-lg font-semibold mb-2">Samples</h2> */}
        <pre className="whitespace-pre-wrap text-sm">
          {JSON.stringify(latestOximeterSamples, null, 2)
            .slice(2, -2)
            .replaceAll('"', "")
            .replaceAll(",", "")}
        </pre>
      </div>
    </div>
  );
}
