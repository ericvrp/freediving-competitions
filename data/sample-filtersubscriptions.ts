import { type FilterSubscription } from "@/types/FilterSubscription";

export const sampleFilterSubscriptions: FilterSubscription[] = [
  {
    name: "All competitions",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: { any: [], all: [], none: [] },
  },
  {
    name: "Dutch/Belgium/German POOL competitions",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: {
      any: [
        { key: "location", value: "Netherlands" },
        { key: "location", value: "Belgium" },
        { key: "location", value: "Germany" },
      ],
      all: [{ key: "type", value: "POOL" }],
      none: [],
    },
  },
  {
    name: "Egypt/Greece/Cyprus/Turkey/France DEPTH competitions",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: {
      any: [
        { key: "location", value: "Egypt" },
        { key: "location", value: "Greece" },
        { key: "location", value: "Cyprus" },
        { key: "location", value: "Turkey" },
        { key: "location", value: "France" },
      ],
      all: [{ key: "type", value: "DEPTH" }],
      none: [],
    },
  },
];
