import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Bluetooth,
  BluetoothSearching,
  BluetoothConnected,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

// https://www.alexwhittemore.com/reverse-engineering-cheap-ble-devices/
const MAX_DISPLAYED_OXIMETER_SAMPLES = 1;

type OximeterSample = {
  spo2: number;
  hr: number;
  pi: number;
};

const HYPOXIO_THRESHOLD = 80; // below this we have some onscreen indicator
const DEFAULT_MINIMUM = 1000;
const DEFAULT_MAXIMUM = 0;

const INITIAL_MIN_SAMPLE: OximeterSample = {
  spo2: DEFAULT_MINIMUM,
  hr: DEFAULT_MINIMUM,
  pi: DEFAULT_MINIMUM,
};

const INITIAL_MAX_SAMPLE: OximeterSample = {
  spo2: DEFAULT_MAXIMUM,
  hr: DEFAULT_MAXIMUM,
  pi: DEFAULT_MAXIMUM,
};

type OximeterData = OximeterSample & {
  timestamp: Date;
};

type OximeterProps = {
  breathholdId?: number; // Optional prop to track current breathhold
};

//
export const Oximeter = ({ breathholdId }: OximeterProps) => {
  const [oximeterSamples, setOximeterSamples] = useState<Array<OximeterData>>(
    []
  );
  const [minOximeterSample, setMinOximeterSample] =
    useState<OximeterSample>(INITIAL_MIN_SAMPLE);
  const [maxOximeterSample, setMaxOximeterSample] =
    useState<OximeterSample>(INITIAL_MAX_SAMPLE);

  const [isConnecting, setIsConnecting] = useState(false);
  const [device, setDevice] = useState<BluetoothDevice | null>(null);

  // Reset min/max values when a new breathhold starts
  useEffect(() => {
    if (device && breathholdId !== undefined) {
      setMinOximeterSample(INITIAL_MIN_SAMPLE);
      setMaxOximeterSample(INITIAL_MAX_SAMPLE);
    }
  }, [breathholdId, device]);

  const connectToOximeter = async () => {
    try {
      setMinOximeterSample(INITIAL_MIN_SAMPLE);
      setMaxOximeterSample(INITIAL_MAX_SAMPLE);

      setIsConnecting(true);
      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { services: ["cdeacb80-5235-4c07-8846-93a37ee6b86d"] }, // Standard Pulse Oximeter Service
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

    setMinOximeterSample((prev) => ({
      spo2: Math.min(prev.spo2, spo2),
      hr: Math.min(prev.hr, hr),
      pi: Math.min(prev.pi, pi),
    }));

    setMaxOximeterSample((prev) => ({
      spo2: Math.max(prev.spo2, spo2),
      hr: Math.max(prev.hr, hr),
      pi: Math.max(prev.pi, pi),
    }));

    setOximeterSamples((prev) => [
      {
        timestamp: new Date(),
        spo2,
        hr,
        pi,
      },
      ...prev,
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
        <>
          {/* <Button onClick={disconnect} variant="outline">
              <>
                <BluetoothConnected /> Disconnect Oximeter
              </>
            </Button> */}
          {device && oximeterSamples.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead></TableHead>
                  <TableHead>SpO2</TableHead>
                  <TableHead>BPM</TableHead>
                  <TableHead>PI</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="hover:bg-transparent font-bold">
                  <TableCell>Current</TableCell>
                  <TableCell>{latestOximeterSamples[0].spo2}%</TableCell>
                  <TableCell>{latestOximeterSamples[0].hr}</TableCell>
                  <TableCell>
                    {latestOximeterSamples[0].pi.toFixed(1)}%
                  </TableCell>
                </TableRow>

                <TableRow className="border-hidden hover:bg-transparent">
                  <TableCell>Min</TableCell>
                  <TableCell
                    className={
                      minOximeterSample.spo2 < HYPOXIO_THRESHOLD &&
                      minOximeterSample.spo2 <= latestOximeterSamples[0].spo2
                        ? "text-red-500"
                        : ""
                    }
                  >
                    {Math.min(
                      minOximeterSample.spo2,
                      latestOximeterSamples[0].spo2
                    )}
                    %
                  </TableCell>
                  <TableCell>
                    {Math.min(
                      minOximeterSample.hr,
                      latestOximeterSamples[0].hr
                    )}
                  </TableCell>
                  <TableCell>
                    {Math.min(
                      minOximeterSample.pi,
                      latestOximeterSamples[0].pi
                    ).toFixed(1)}
                    %
                  </TableCell>
                </TableRow>

                <TableRow className="border-hidden hover:bg-transparent">
                  <TableCell>Max</TableCell>
                  <TableCell>
                    {Math.max(
                      maxOximeterSample.spo2,
                      latestOximeterSamples[0].spo2
                    )}
                    %
                  </TableCell>
                  <TableCell>
                    {Math.max(
                      maxOximeterSample.hr,
                      latestOximeterSamples[0].hr
                    )}
                  </TableCell>
                  <TableCell>
                    {Math.max(
                      maxOximeterSample.pi,
                      latestOximeterSamples[0].pi
                    ).toFixed(1)}
                    %
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </>
      )}
    </div>
  );
};
