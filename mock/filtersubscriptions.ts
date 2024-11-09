import { type FilterSubscription } from "@/types/FilterSubscription";

export const mockedFilterSubscriptions: FilterSubscription[] = [
  {
    name: "Dutch/Belgium/German POOL competitions",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: process.env.MY_EMAIL_ADDRESS || "",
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
    ownerEmail: process.env.MY_EMAIL_ADDRESS || "",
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
  {
    name: "All competitions",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: process.env.MY_EMAIL_ADDRESS || "",
    filters: { any: [], all: [], none: [] },
  },
  {
    name: "[disabled] All competitions",
    id: crypto.randomUUID(),
    include: "NOTHING",
    ownerEmail: process.env.MY_EMAIL_ADDRESS || "",
    filters: { any: [], all: [], none: [] },
  },
  {
    name: "[disabled] Another account",
    id: crypto.randomUUID(),
    include: "NOTHING",
    ownerEmail: "anotheraccount@somewhere.else",
    filters: { any: [], all: [], none: [] },
  },
];
