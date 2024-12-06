"use client";

import { useState } from "react";
import FitParser, { FitData, FitParserOptions } from "fit-file-parser";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ParsedFitFile {
  filename: string;
  data: FitData;
}

interface HeartRateRecord {
  timestamp: string;
  heart_rate: number;
}

const chartConfig = {
  heart_rate: {
    label: "Heart Rate",
    color: "#8884d8",
  },
} satisfies ChartConfig;

export default function FitPage() {
  const [parsedData, setParsedData] = useState<ParsedFitFile[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files) return;

    const newParsedData: ParsedFitFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const arrayBuffer = await file.arrayBuffer();

      const options: FitParserOptions = {
        force: true,
        speedUnit: "km/h",
        lengthUnit: "m",
        temperatureUnit: "celsius",
        elapsedRecordField: true,
        mode: "list",
      };

      const fitParser = new FitParser(options);

      try {
        const result = await new Promise<FitData>((resolve, reject) => {
          fitParser.parse(arrayBuffer, (error, data) => {
            if (error) {
              reject(error);
            } else {
              resolve(data);
            }
          });
        });

        newParsedData.push({
          filename: file.name,
          data: result,
        });
      } catch (error) {
        console.error(`Error parsing ${file.name}:`, error);
      }
    }

    setParsedData(newParsedData);
    setActiveIndex(0);
  };

  const handlePrevious = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev < parsedData.length - 1 ? prev + 1 : prev));
  };

  // Prepare heart rate data for chart
  const heartRateData: HeartRateRecord[] =
    parsedData.length > 0 && parsedData[activeIndex].data.records
      ? parsedData[activeIndex].data.records.map(
          (record) =>
            ({
              timestamp: new Date(
                record.timestamp as string
              ).toLocaleTimeString(),
              heart_rate: record.heart_rate,
            } as HeartRateRecord)
        )
      : [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">.fit File Parser</h1>

      <input
        type="file"
        accept=".fit"
        multiple
        onChange={handleFileUpload}
        className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-full file:border-0
            file:text-sm file:font-semibold
            file:bg-violet-50 file:text-violet-700
            hover:file:bg-violet-100"
      />

      {parsedData.length > 0 && (
        <div className="">
          <div className="flex items-center justify-between gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrevious}
              disabled={activeIndex === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              File {activeIndex + 1} of {parsedData.length} -{" "}
              {parsedData[activeIndex].filename}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={handleNext}
              disabled={activeIndex === parsedData.length - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Heart Rate Line Chart */}
          {heartRateData.length > 0 && (
            <div className="max-w-screen-lg">
              <ChartContainer config={chartConfig}>
                <ResponsiveContainer>
                  <LineChart data={heartRateData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timestamp" />
                    <YAxis
                      label={{
                        value: "Heart Rate (bpm)",
                        angle: -90,
                        position: "insideLeft",
                      }}
                    />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="heart_rate"
                      stroke="#8884d8"
                      activeDot={{ r: 8 }}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
