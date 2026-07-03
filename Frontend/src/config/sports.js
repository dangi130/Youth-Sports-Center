import { Dumbbell, Goal, Trophy, Volleyball } from "lucide-react";

export const mainSports = [
  {
    name: "Cricket",
    color: "#0f766e",
    icon: Trophy,
    summary: "Team entries, fixtures, runs, wickets, and final winner tracking.",
    requiredPlayers: 15,
  },
  {
    name: "Badminton",
    color: "#7c3aed",
    icon: Dumbbell,
    summary: "Singles and doubles matches with court-wise scheduling and winners.",
    requiredPlayers: 2,
  },
  {
    name: "Football",
    color: "#1d4ed8",
    icon: Goal,
    summary: "Ground fixtures, goals, match status, and champion highlights.",
    requiredPlayers: 15,
  },
  {
    name: "Basketball",
    color: "#dc6b19",
    icon: Trophy,
    summary: "Court matches, points, semi-finals, finals, and top performers.",
    requiredPlayers: 5,
  },
  {
    name: "Volleyball",
    color: "#be123c",
    icon: Volleyball,
    summary: "Pool matches, sets, finalists, and winner board updates.",
    requiredPlayers: 6,
  },
];

export const mainSportNames = mainSports.map((sport) => sport.name);

export const sportPlayerRequirements = mainSports.reduce(
  (requirements, sport) => ({
    ...requirements,
    [sport.name]: sport.requiredPlayers,
  }),
  {}
);
