/** Hero scene geometry, viewBox 0 0 1200 320. */
export const VB = { w: 1200, h: 320 };

export const HILLS = {
  far: "M0 205 C180 150 360 168 540 188 S880 112 1200 140 V320 H0 Z",
  main: "M360 320 C500 250 690 150 930 128 C1040 118 1130 146 1200 170 V320 Z",
  near: "M0 262 C170 232 320 250 540 306 L560 320 H0 Z",
  front: "M760 320 C860 286 1010 276 1200 292 V320 Z",
};

/** Winding path from the valley up to the summit (also the walker's route). */
export const PATH = "M610 320 C650 292 708 286 724 262 C744 232 692 216 742 196 C792 176 852 176 872 160 C896 142 908 135 926 130";

export const SUMMIT = { x: 930, y: 129 };

export const SKY = {
  sun: { morning: { x: 1080, y: 78 }, afternoon: { x: 1010, y: 58 }, evening: { x: 1050, y: 150 } },
  moon: { x: 1078, y: 66 },
  stars: [
    [640, 40], [720, 90], [820, 34], [905, 70], [1000, 26], [1150, 104], [1170, 30], [760, 58],
  ] as const,
  clouds: [
    { x: 640, y: 54, s: 1 },
    { x: 880, y: 92, s: 0.75 },
    { x: 1100, y: 40, s: 0.9 },
  ],
};
