"use client";

import { useState } from "react";
import FitParser, { FitData, FitParserOptions } from "fit-file-parser";

interface ParsedFitFile {
  filename: string;
  data: FitData;
}

export default function FitPage() {
  const [parsedData, setParsedData] = useState<ParsedFitFile[]>([]);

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
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">.fit File Parser</h1>

      <div className="mb-4">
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
      </div>

      {parsedData.map((item, index) => (
        <div key={index} className="mb-8">
          <h2 className="text-xl font-semibold mb-2">{item.filename}</h2>
          <pre className="--bg-gray-100 p-4 rounded-lg overflow-auto max-h-[500px]">
            {JSON.stringify(item.data, null, 2)}
          </pre>
        </div>
      ))}
    </div>
  );
}
