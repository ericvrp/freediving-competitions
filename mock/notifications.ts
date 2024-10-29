import { type Notification } from "@/types/Notification";

export const notifications: Notification[] = [
  {
    name: "Eric (Dutch/Belgium/German POOL competitions)",
    id: crypto.randomUUID(),
    include: "UPDATED",
    type: "EMAIL",
    accountId: process.env.MY_EMAIL_ADDRESS || "",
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
    name: "Eric (Egypt/Greece/Cyprus/Turkey DEPTH competitions)",
    id: crypto.randomUUID(),
    include: "UPDATED",
    type: "EMAIL",
    accountId: process.env.MY_EMAIL_ADDRESS || "",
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
    name: "Eric (all pool and depth competitions)",
    id: crypto.randomUUID(),
    include: "UPDATED",
    type: "EMAIL",
    accountId: process.env.MY_EMAIL_ADDRESS || "",
    filters: { any: [], all: [], none: [] },
  },
  {
    name: "Eric (all pool and depth competitions) [disabled]",
    id: crypto.randomUUID(),
    include: "NOTHING",
    type: "EMAIL",
    accountId: process.env.MY_EMAIL_ADDRESS || "",
    filters: { any: [], all: [], none: [] },
  },
];
