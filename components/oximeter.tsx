import { useState } from "react";
import { toast } from "sonner";
import {
  Bluetooth,
  BluetoothSearching,
  BluetoothConnected,
  Infinity,
} from "lucide-react";

import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

// https://www.alexwhittemore.com/reverse-engineering-cheap-ble-devices/
const MAX_DISPLAYED_OXIMETER_SAMPLES = 1;

type OximeterSample = {
  spo2: number;
  hr: number;
  pi: number;
};

const NO_SAMPLE = 1000;
const NO_EXIMETER_SAMPLE: OximeterSample = {
  spo2: NO_SAMPLE,
  hr: NO_SAMPLE,
  pi: NO_SAMPLE,
};

type OximeterData = OximeterSample & {
  timestamp: Date;
};

//
export const Oximeter = () => {
  const [oximeterSamples, setOximeterSamples] = useState<Array<OximeterData>>(
    []
  );
  const [lowestOximeterSample, setLowestOximeterSample] =
    useState<OximeterSample>(NO_EXIMETER_SAMPLE);

  const [isConnecting, setIsConnecting] = useState(false);
  const [device, setDevice] = useState<BluetoothDevice | null>(null);

  const connectToOximeter = async () => {
    try {
      setLowestOximeterSample(NO_EXIMETER_SAMPLE);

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
        toast.error("Failed to connect to GATT server");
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

      toast.success("Oximeter connected");
    } catch (error) {
      toast.info((error as any).message);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleOximeterData = (event: any) => {
    const dataView = new DataView(event.target.value.buffer);
    if (dataView.getUint8(0) != 129) return; // not the data we are interested in

    const spo2 = dataView.getUint8(2);
    const hr = dataView.getUint8(1);
    const pi = dataView.getUint8(3) / 10;

    if (spo2 <= 0 || spo2 > 100 || hr <= 10 || hr > 200 || pi <= 0) return; // not a correct sample (yet)

    setLowestOximeterSample({
      spo2: Math.min(lowestOximeterSample.spo2, spo2),
      hr: Math.min(lowestOximeterSample.hr, hr),
      pi: Math.min(lowestOximeterSample.pi, pi),
    });

    setOximeterSamples([
      {
        timestamp: new Date(),
        spo2,
        hr,
        pi,
      },
      ...oximeterSamples,
    ]);
  };

  const handleDisconnection = () => {
    setDevice(null);
    setOximeterSamples([]);
  };

  const disconnect = async () => {
    if (device?.gatt?.connected) {
      await device.gatt.disconnect();
    }
    if (device) toast.info("Oximeter disconnected");
    handleDisconnection();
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
          <Button
            onClick={connectToOximeter}
            disabled={isConnecting}
            variant="outline"
          >
            {isConnecting ? (
              <>
                <BluetoothSearching /> Connecting Oximeter...
              </>
            ) : (
              <>
                <Bluetooth /> Connect Oximeter
              </>
            )}
          </Button>
        ) : (
          <div className="flex flex-col gap-2">
            <Button onClick={disconnect} variant="outline">
              <>
                <BluetoothConnected /> Disconnect Oximeter
              </>
            </Button>
            {device && oximeterSamples.length > 0 && (
              <Table>
                <TableBody>
                  <TableRow className="border-hidden hover:bg-transparent">
                    <TableCell className="text-right">SpO2</TableCell>
                    <TableCell className="text-left">
                      {latestOximeterSamples[0].spo2}% (
                      {lowestOximeterSample.spo2}% lowest)
                    </TableCell>
                  </TableRow>
                  <TableRow className="border-hidden hover:bg-transparent">
                    <TableCell className="text-right">BPM</TableCell>
                    <TableCell className="text-left">
                      {latestOximeterSamples[0].hr} ({lowestOximeterSample.hr}{" "}
                      lowest)
                    </TableCell>
                  </TableRow>
                  <TableRow className="border-hidden hover:bg-transparent">
                    <TableCell className="text-right">PI</TableCell>
                    <TableCell className="text-left">
                      {latestOximeterSamples[0].pi}% ({lowestOximeterSample.pi}%
                      lowest)
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            )}
          </div>
        )}
      </div>
    </div>
  );

  //   <pre className="whitespace-pre-wrap text-sm">
  //         {JSON.stringify(latestOximeterSamples, null, 2)
  //         .slice(2, -2)
  //         .replaceAll('"', "")
  //         .replaceAll(",", "")}
  //   </pre>

  //   return (
  //     <Button variant="outline">
  //       <Bluetooth />
  //       Connect Oximeter
  //     </Button>
  //   );

  //   return (
  //     <Card>
  //       <CardHeader>
  //         <CardTitle>
  //           <Button variant="outline">
  //             <Bluetooth />
  //             Connect Oximeter
  //           </Button>
  //         </CardTitle>
  //         <CardDescription></CardDescription>
  //       </CardHeader>
  //       <CardContent>TODO</CardContent>
  //     </Card>
  //   );
};
