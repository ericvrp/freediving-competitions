import { DaySchedule } from "@/types/DaySchedule";

export const DEFAULT_DAYSCHEDULE_TEMPLATES: DaySchedule[] = [
  {
    id: "abc12345-6789-0123-4567-890123450000",
    name: "Empty Day Schedule",
    events: [],
    comments: "",
  },

  {
    id: "550e8400-e29b-41d4-a716-446655440005",
    name: "Depth competition",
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
        name: "Put suit on",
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
    name: "Static competition (simplified)",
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
        name: "Start warmup",
        comments: "",
        when: {
          type: "relative",
          relativeToEvent: "150e8400-e29b-41d4-a716-446655440100", // OT
          offsetMinutes: -30,
        },
      },
      {
        id: "150e8400-e29b-41d4-a716-446655440102",
        name: "Put suit on",
        comments: "",
        when: {
          type: "relative",
          relativeToEvent: "150e8400-e29b-41d4-a716-446655440101", // Put suit on
          offsetMinutes: -10,
        },
      },
    ],
  },

  {
    id: "250e8400-e29b-41d4-a716-446655440000",
    name: "Static competition (5 warmups)",
    comments:
      "Countdown: 2min,1:30,1:30,20,10,5,4,3,2,1,OT,+1,2,3... | Warmup: AP 2:30 (tik 1:30,2:00,2:30,2:45,3:00...)",
    events: [
      {
        id: "250e8400-e29b-41d4-a716-446655440001",
        name: "Water entry",
        comments: "Water (30.3C) in with 3mm suit",
        when: {
          type: "relative",
          relativeToEvent: "250e8400-e29b-41d4-a716-446655440008",
          offsetMinutes: -34,
        },
      },
      {
        id: "250e8400-e29b-41d4-a716-446655440002",
        name: "Warmup 1",
        comments: "5 minutes warmup (incl. recovery)",
        when: {
          type: "relative",
          relativeToEvent: "250e8400-e29b-41d4-a716-446655440008",
          offsetMinutes: -32,
        },
      },
      {
        id: "250e8400-e29b-41d4-a716-446655440003",
        name: "Warmup 2",
        comments: "5 minutes warmup (incl. recovery)",
        when: {
          type: "relative",
          relativeToEvent: "250e8400-e29b-41d4-a716-446655440008",
          offsetMinutes: -27,
        },
      },
      {
        id: "250e8400-e29b-41d4-a716-446655440004",
        name: "Warmup 3",
        comments: "6 minutes warmup (incl. recovery)",
        when: {
          type: "relative",
          relativeToEvent: "250e8400-e29b-41d4-a716-446655440008",
          offsetMinutes: -22,
        },
      },
      {
        id: "250e8400-e29b-41d4-a716-446655440005",
        name: "Warmup 4",
        comments: "7 minutes warmup (incl. recovery)",
        when: {
          type: "relative",
          relativeToEvent: "250e8400-e29b-41d4-a716-446655440008",
          offsetMinutes: -16,
        },
      },
      {
        id: "250e8400-e29b-41d4-a716-446655440006",
        name: "Warmup 5",
        comments: "4 minutes warmup (incl. recovery)",
        when: {
          type: "relative",
          relativeToEvent: "250e8400-e29b-41d4-a716-446655440008",
          offsetMinutes: -9,
        },
      },
      {
        id: "250e8400-e29b-41d4-a716-446655440007",
        name: "Competition zone",
        comments: "Remove watch, bring pool noodle",
        when: {
          type: "relative",
          relativeToEvent: "250e8400-e29b-41d4-a716-446655440008",
          offsetMinutes: -5,
        },
      },
      {
        id: "250e8400-e29b-41d4-a716-446655440009",
        name: "Breathe",
        comments: "",
        when: {
          type: "relative",
          relativeToEvent: "250e8400-e29b-41d4-a716-446655440008",
          offsetMinutes: -4,
        },
      },
      {
        id: "250e8400-e29b-41d4-a716-446655440008",
        name: "Official Time (OT)",
        comments: "AP 4:30 (tik 3:30, 4:00, 4:30, 4:45, 5:00...)",
        when: { type: "absolute" },
      },
    ],
  },
];
