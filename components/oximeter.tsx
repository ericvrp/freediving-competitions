// https://www.alexwhittemore.com/reverse-engineering-cheap-ble-devices/

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Bluetooth,
  BluetoothSearching,
  // BluetoothConnected,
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
import { type OximeterMeasurement } from "@/types/Oximeter";
import {
  DEFAULT_MAXIMUM,
  DEFAULT_MINIMUM,
  HYPOXIC_THRESHOLD,
} from "@/lib/oximeter";
import { useClientSideState } from "@/hooks/use-client-side-state";

const INITIAL_MIN_MEASUREMENT: OximeterMeasurement = {
  spo2: DEFAULT_MINIMUM,
  hr: DEFAULT_MINIMUM,
  pi: DEFAULT_MINIMUM,
};

const INITIAL_MAX_MEASUREMENT: OximeterMeasurement = {
  spo2: DEFAULT_MAXIMUM,
  hr: DEFAULT_MAXIMUM,
  pi: DEFAULT_MAXIMUM,
};

type OximeterProps = {
  breathholdId: number; // to detect when to reset min/max measurements
  onMeasurement: (measurement: OximeterMeasurement) => void; // Callback for new samples
  onClickWhenConnected: () => void;
};

//
export const Oximeter = ({
  breathholdId,
  onMeasurement,
  onClickWhenConnected,
}: OximeterProps) => {
  const { isLocked } = useClientSideState();

  const [latestMeasurement, setLatestMeasurement] =
    useState<OximeterMeasurement | null>(null);
  const [minOximeterMeasurement, setMinOximeterMeasurement] =
    useState<OximeterMeasurement>(INITIAL_MIN_MEASUREMENT);
  const [maxOximeterMeasurement, setMaxOximeterMeasurement] =
    useState<OximeterMeasurement>(INITIAL_MAX_MEASUREMENT);

  const [isConnecting, setIsConnecting] = useState(false);
  const [device, setDevice] = useState<BluetoothDevice | null>(null);

  // Reset min/max values when a new breathhold starts
  useEffect(() => {
    if (device && breathholdId !== undefined) {
      setMinOximeterMeasurement(INITIAL_MIN_MEASUREMENT);
      setMaxOximeterMeasurement(INITIAL_MAX_MEASUREMENT);
    }
  }, [breathholdId, device]);

  const connectToOximeter = async () => {
    try {
      setMinOximeterMeasurement(INITIAL_MIN_MEASUREMENT);
      setMaxOximeterMeasurement(INITIAL_MAX_MEASUREMENT);
      setLatestMeasurement(null);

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

    setMinOximeterMeasurement((prev) => ({
      spo2: Math.min(prev.spo2!, spo2),
      hr: Math.min(prev.hr!, hr),
      pi: Math.min(prev.pi!, pi),
    }));

    setMaxOximeterMeasurement((prev) => ({
      spo2: Math.max(prev.spo2!, spo2),
      hr: Math.max(prev.hr!, hr),
      pi: Math.max(prev.pi!, pi),
    }));

    const newMeasurement: OximeterMeasurement = {
      spo2,
      hr,
      pi,
    };
    setLatestMeasurement(newMeasurement);
    onMeasurement(newMeasurement);
  };

  const handleDisconnection = () => {
    setDevice(null);
    setLatestMeasurement(null);
  };

  const disconnect = async () => {
    if (device?.gatt?.connected) {
      await device.gatt.disconnect();
    }
    if (device) toast.info("Oximeter disconnected");
    handleDisconnection();
  };

  const ConnectButton = () => {
    if (isLocked) return null;

    return (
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
    );
  };

  return (
    <div className="space-x-2">
      {!device ? (
        <ConnectButton />
      ) : (
        <>
          {/* <Button onClick={disconnect} variant="outline">
              <>
                <BluetoothConnected /> Disconnect Oximeter
              </>
            </Button> */}
          {device && latestMeasurement && (
            <Table onClick={onClickWhenConnected} className="cursor-pointer">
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
                  <TableCell>{latestMeasurement.spo2}%</TableCell>
                  <TableCell>{latestMeasurement.hr}</TableCell>
                  <TableCell>{latestMeasurement.pi!.toFixed(1)}%</TableCell>
                </TableRow>

                <TableRow className="border-hidden hover:bg-transparent">
                  <TableCell>Min</TableCell>
                  <TableCell
                    className={
                      minOximeterMeasurement.spo2! < HYPOXIC_THRESHOLD
                        ? "text-red-500"
                        : ""
                    }
                  >
                    {Math.min(
                      minOximeterMeasurement.spo2!,
                      latestMeasurement.spo2!
                    )}
                    %
                  </TableCell>
                  <TableCell>
                    {Math.min(
                      minOximeterMeasurement.hr!,
                      latestMeasurement.hr!
                    )}
                  </TableCell>
                  <TableCell>
                    {Math.min(
                      minOximeterMeasurement.pi!,
                      latestMeasurement.pi!
                    ).toFixed(1)}
                    %
                  </TableCell>
                </TableRow>

                <TableRow className="border-hidden hover:bg-transparent">
                  <TableCell>Max</TableCell>
                  <TableCell>
                    {Math.max(
                      maxOximeterMeasurement.spo2!,
                      latestMeasurement.spo2!
                    )}
                    %
                  </TableCell>
                  <TableCell>
                    {Math.max(
                      maxOximeterMeasurement.hr!,
                      latestMeasurement.hr!
                    )}
                  </TableCell>
                  <TableCell>
                    {Math.max(
                      maxOximeterMeasurement.pi!,
                      latestMeasurement.pi!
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
