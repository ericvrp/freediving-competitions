import { DaySchedule } from "@/types/DaySchedule";

export const DEFAULT_DAYSCHEDULE_TEMPLATES: DaySchedule[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440005",
    name: "Sharm depth competition",
    comments: "Bring pool noodles and airplane pillow",
    events: [
      {
        id: "550e8400-e29b-41d4-a716-446655440006",
        name: "Taxi",
        comments: "Travel to competition venue",
        when: {
          type: "relative",
          relativeToEvent: "550e8400-e29b-41d4-a716-446655440009", // OT
          offsetMinutes: -120,
        },
      },
      {
        id: "550e8400-e29b-41d4-a716-446655440007",
        name: "SpO2% Check",
        comments: "Registration and oxygen saturation check",
        when: {
          type: "relative",
          relativeToEvent: "550e8400-e29b-41d4-a716-446655440009", // OT
          offsetMinutes: -65,
        },
      },
      {
        id: "550e8400-e29b-41d4-a716-446655440008",
        name: "Change",
        comments: "Get dressed and go to the water",
        when: {
          type: "relative",
          relativeToEvent: "550e8400-e29b-41d4-a716-446655440009", // OT
          offsetMinutes: -45,
        },
      },
      {
        id: "550e8400-e29b-41d4-a716-446655440009",
        name: "Official Time (OT)",
        comments: "Relax",
        when: { type: "absolute" }, // time: undefined
      },
    ],
  },

  {
    id: "150e8400-e29b-41d4-a716-446655440123",
    name: "Static competition",
    comments: "",
    events: [
      {
        id: "150e8400-e29b-41d4-a716-446655440100",
        name: "Official Time (OT)",
        comments: "Relax",
        when: { type: "absolute" }, // time: undefined
      },
      {
        id: "150e8400-e29b-41d4-a716-446655440101",
        name: "Put suit on",
        comments: "",
        when: {
          type: "relative",
          relativeToEvent: "150e8400-e29b-41d4-a716-446655440100", // OT
          offsetMinutes: -40,
        },
      },
      {
        id: "150e8400-e29b-41d4-a716-446655440102",
        name: "Start warmup",
        comments: "",
        when: {
          type: "relative",
          relativeToEvent: "150e8400-e29b-41d4-a716-446655440101", // Put suit on
          offsetMinutes: -10,
        },
      },
    ],
  },
];
