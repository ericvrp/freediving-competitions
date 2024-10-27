import { type Notification } from "@/types/Notification";

export const notifications: Notification[] = [
  {
    enabled: true,
    type: "CONSOLE",
    name: "Eric (console)",
    id: "",
    filters: [],
  },
  {
    enabled: true,
    type: "EMAIL",
    name: "Eric (email)",
    id: process.env.MY_EMAIL_ADDRESS || "",
    filters: [],
  },
  {
    enabled: true,
    type: "WHATSAPP",
    name: "Eric (WhatsApp)",
    id: process.env.MY_WHATSAPP_NUMBER || "",
    filters: [],
  },
  {
    enabled: false,
    type: "CONSOLE",
    name: "Eric (console) [disabled]",
    id: "",
    filters: [],
  },
];
