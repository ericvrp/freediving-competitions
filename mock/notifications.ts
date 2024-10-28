import { type Notification } from "@/types/Notification";

export const notifications: Notification[] = [
  {
    id: crypto.randomUUID(),
    enabled: true,
    type: "EMAIL",
    accountId: process.env.MY_EMAIL_ADDRESS || "",
    name: "Eric (Dutch/Belgium/German MIXED competitions)",
    filters: {
      any: [
        { key: "location", value: "Netherlands" },
        { key: "location", value: "Belgium" },
        { key: "location", value: "Germany" },
      ],
      all: [{ key: "type", value: "MIXED" }],
      none: [],
    },
  },
  {
    id: crypto.randomUUID(),
    enabled: true,
    type: "EMAIL",
    accountId: process.env.MY_EMAIL_ADDRESS || "",
    name: "Eric (Dutch/Belgium/German POOL competitions)",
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
    id: crypto.randomUUID(),
    enabled: true,
    type: "EMAIL",
    accountId: process.env.MY_EMAIL_ADDRESS || "",
    name: "Eric (Egypt/Greece/Cyprus/Turkey DEPTH competitions)",
    filters: {
      any: [
        { key: "location", value: "Egypt" },
        { key: "location", value: "Greece" },
        { key: "location", value: "Cyprus" },
        { key: "location", value: "Turkey" },
      ],
      all: [{ key: "type", value: "DEPTH" }],
      none: [],
    },
  },
  {
    id: crypto.randomUUID(),
    enabled: true,
    type: "EMAIL",
    accountId: process.env.MY_EMAIL_ADDRESS || "",
    name: "Eric (no POOL competitions)",
    filters: {
      any: [],
      all: [],
      none: [{ key: "type", value: "POOL" }],
    },
  },
  {
    id: crypto.randomUUID(),
    enabled: false,
    type: "EMAIL",
    accountId: process.env.MY_EMAIL_ADDRESS || "",
    name: "Eric (console) [disabled]",
    filters: { any: [], all: [], none: [] },
  },
];
