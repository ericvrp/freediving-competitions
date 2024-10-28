import { type Notification } from "@/types/Notification";

export const notifications: Notification[] = [
  {
    id: crypto.randomUUID(),
    enabled: true,
    type: "CONSOLE",
    accountId: "",
    name: "Eric (console)",
    filters: {
      any: [{ key: "location", value: "netherlands" }],
      all: [{ key: "type", value: "POOL" }],
      none: [],
    },
  },
  // {
  //   id: crypto.randomUUID(),
  //   enabled: true,
  //   type: "EMAIL",
  //   accountId: process.env.MY_EMAIL_ADDRESS || "",
  //   name: "Eric (email)",
  //   filters: [],
  // },
  // {
  //   id: crypto.randomUUID(),
  //   enabled: true,
  //   type: "WHATSAPP",
  //   accountId: process.env.MY_WHATSAPP_NUMBER || "",
  //   name: "Eric (WhatsApp)",
  //   filters: [],
  // },
  // {
  //   id: crypto.randomUUID(),
  //   enabled: false,
  //   type: "CONSOLE",
  //   accountId: "",
  //   name: "Eric (console) [disabled]",
  //   filters: [],
  // },
];
