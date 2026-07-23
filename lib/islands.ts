export type IslandArea = {
  id: string;
  name: string;
  tagline: string;
  emoji: string;
  /** Position of the area marker on the island map, in SVG viewBox units (0-1000 x 0-720) */
  x: number;
  y: number;
};

export const ISLAND_AREAS: IslandArea[] = [
  {
    id: "idea-cove",
    name: "Idea Cove",
    tagline: "Where every journey begins",
    emoji: "💡",
    x: 175,
    y: 505,
  },
  {
    id: "launch-beach",
    name: "Launch Beach",
    tagline: "Ship it and see what floats",
    emoji: "🚀",
    x: 390,
    y: 580,
  },
  {
    id: "customer-jungle",
    name: "Customer Jungle",
    tagline: "Find the people who need you",
    emoji: "🌴",
    x: 620,
    y: 520,
  },
  {
    id: "funding-mountain",
    name: "Funding Mountain",
    tagline: "The long climb for capital",
    emoji: "⛰️",
    x: 500,
    y: 205,
  },
  {
    id: "pivot-valley",
    name: "Pivot Valley",
    tagline: "When the map needs redrawing",
    emoji: "🔄",
    x: 330,
    y: 350,
  },
  {
    id: "team-village",
    name: "Team Village",
    tagline: "No one builds alone",
    emoji: "🏘️",
    x: 640,
    y: 350,
  },
  {
    id: "growth-peak",
    name: "Growth Peak",
    tagline: "The view from traction",
    emoji: "📈",
    x: 790,
    y: 240,
  },
  {
    id: "burnout-bay",
    name: "Burnout Bay",
    tagline: "Rest is part of the route",
    emoji: "🌅",
    x: 845,
    y: 470,
  },
];

export const areaById = (id: string) =>
  ISLAND_AREAS.find((a) => a.id === id);
