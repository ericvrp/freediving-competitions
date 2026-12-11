/*
    https://drive.google.com/drive/folders/1sV2D66MwuMOvZ-sco2DASuvQVbIQLhJT
        4.2.9 The following countdown is conducted in English by the speaker and where possible for World
        Championships by an automated system (i.e. AIDA countdown App). The countdown shall consist of:
        2 minutes to official top, 1'30, 1 minute, 30 seconds, 20, 10, 5, 4, 3, 2, 1, official top, plus 1, 2, 3, 4, 5, 6, 7,
        8, 9, 10, 20, 25, 26, 27, 28, 29, 30, start cancelled.
*/
export const AIDA_COUNTDOWN_PROTOCOL = [120, 90, 60, 30, 20, 10, 5, 4, 3, 2, 1];
export const AIDA_COUNTUP_PROTOCOL = [
  -1, -2, -3, -4, -5, -6, -7, -8, -9, -10, -20, -25, -26, -27, -28, -29, -30,
];

export const AIDA_COUNTUP_LAST_SECOND =
  Math.abs(AIDA_COUNTUP_PROTOCOL[AIDA_COUNTUP_PROTOCOL.length - 1]);
export const AIDA_START_CANCELED_AFTER_SECONDS = AIDA_COUNTUP_LAST_SECOND + 1;
// Keep the device awake while the cancellation clip plays.
export const AIDA_ANNOUNCEMENTS_END_SECONDS = AIDA_START_CANCELED_AFTER_SECONDS + 2;

export const SHORT_COUNTUP_LAST_SECOND = 10;
export const SHORT_COUNTUP_PROTOCOL = AIDA_COUNTUP_PROTOCOL.filter(
  (offset) => offset >= -SHORT_COUNTUP_LAST_SECOND
);

export const CMAS_COUNTDOWN_PROTOCOL = [
  180, // last 3 minutes
  120, // 2 minutes
  90, // 1 minute 30 seconds
  60, // 1 minute
  30, // 30 seconds
  20, // 20 seconds
  10, // 10 seconds
  5, // 5
  4, // 4
  3, // 3
  2, // 2
  1, // 1
  // top time
  // plus 10 seconds
  // plus 20 seconds
  // 25
  // 26
  // 27
  // 28
  // 29
  // 30
];
