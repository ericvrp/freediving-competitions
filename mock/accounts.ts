import { Account } from "@/types/Account";

export const accounts: Account[] = [
  {
    enabled: true,
    type: "CONSOLE",
    name: "Eric (console)",
    id: "",
  },
  {
    enabled: true,
    type: "EMAIL",
    name: "Eric (email)",
    id: process.env.MY_EMAIL_ADDRESS || "",
  },
  {
    enabled: true,
    type: "WHATSAPP",
    name: "Eric (WhatsApp)",
    id: process.env.MY_WHATSAPP_NUMBER || "",
  },
  {
    enabled: false,
    type: "CONSOLE",
    name: "Eric (console) [disabled]",
    id: "",
  },
];
