declare module "fit-file-parser" {
  export interface FitParserOptions {
    force?: boolean;
    speedUnit?: string;
    lengthUnit?: string;
    temperatureUnit?: string;
    elapsedRecordField?: boolean;
    mode?: string;
  }

  export interface FitData {
    activity?: Record<string, unknown>;
    sessions?: Record<string, unknown>[];
    laps?: Record<string, unknown>[];
    records?: Record<string, unknown>[];
    events?: Record<string, unknown>[];
    device_info?: Record<string, unknown>[];
    [key: string]: unknown;
  }

  export default class FitParser {
    constructor(options?: FitParserOptions);
    parse(
      content: ArrayBuffer,
      callback: (error: Error | null, data: FitData) => void
    ): void;
  }
}
