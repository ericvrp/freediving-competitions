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
    name: "All competitions (AIDA)",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: {
      any: [],
      all: [{ key: "organization", value: "AIDA" }],
      none: [],
    },
  },
  {
    name: "All competitions (CMAS)",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: {
      any: [],
      all: [{ key: "organization", value: "CMAS" }],
      none: [],
    },
  },

  {
    name: "All competitions (DEPTH)",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: {
      any: [],
      all: [{ key: "type", value: "DEPTH" }],
      none: [],
    },
  },

  {
    name: "All competitions (POOL)",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: {
      any: [],
      all: [{ key: "type", value: "POOL" }],
      none: [],
    },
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
    name: "England/Scotland/Wales/Ireland POOL competitions",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: {
      any: [
        { key: "location", value: "England" },
        { key: "location", value: "Scotland" },
        { key: "location", value: "Wales" },
        { key: "location", value: "Ireland" },
      ],
      all: [{ key: "type", value: "POOL" }],
      none: [],
    },
  },

  {
    name: "Italy/France/Spain/Portugal POOL competitions",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: {
      any: [
        { key: "location", value: "Italy" },
        { key: "location", value: "France" },
        { key: "location", value: "Spain" },
        { key: "location", value: "Portugal" },
      ],
      all: [{ key: "type", value: "POOL" }],
      none: [],
    },
  },

  {
    name: "Italy/France/Spain/Portugal DEPTH competitions",
    id: crypto.randomUUID(),
    include: "UPDATED",
    ownerEmail: "",
    filters: {
      any: [
        { key: "location", value: "Italy" },
        { key: "location", value: "France" },
        { key: "location", value: "Spain" },
        { key: "location", value: "Portugal" },
      ],
      all: [{ key: "type", value: "DEPTH" }],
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
