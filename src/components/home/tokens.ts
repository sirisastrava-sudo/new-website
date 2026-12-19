export const HOME_COLORS = {
  navy: "#0B2A5B",
  blue: "#0B57B7",
  teal: "#0E8C8C",
  green: "#12804A",
  gold: "#F2B53A",
  orange: "#E8731C",
  paper: "#F7FAFC",
  ink: "#12223F",
  white: "#FFFFFF",
} as const;

export type HomeColorName = keyof typeof HOME_COLORS;

export const SCENE_SPACING = 10;
