export type GuideCategory =
  | "Starting"
  | "Building"
  | "Finding customers"
  | "Fundraising"
  | "Hiring"
  | "Pivoting"
  | "Growing"
  | "Recovering from failure"
  | "Founder wellbeing";

export const GUIDE_CATEGORIES: { id: GuideCategory; emoji: string; blurb: string }[] = [
  { id: "Starting", emoji: "💡", blurb: "Validating ideas and taking the first step" },
  { id: "Building", emoji: "🔨", blurb: "Shipping something people can actually use" },
  { id: "Finding customers", emoji: "🧭", blurb: "Winning your first believers" },
  { id: "Fundraising", emoji: "💰", blurb: "Raising capital — or choosing not to" },
  { id: "Hiring", emoji: "🤝", blurb: "Building the team around the mission" },
  { id: "Pivoting", emoji: "🔄", blurb: "Changing course without losing the plot" },
  { id: "Growing", emoji: "📈", blurb: "Scaling what works" },
  { id: "Recovering from failure", emoji: "🌱", blurb: "Getting back up, smarter" },
  { id: "Founder wellbeing", emoji: "🫀", blurb: "Sustaining the human behind the company" },
];

export type Challenge = {
  id: string;
  /** Short quest-style title */
  title: string;
  /** The "find a founder who…" instruction */
  prompt: string;
  /** What the matched founder has actually done — used on profiles */
  experienceLabel: string;
  /** A question to open a real conversation, not a checkbox */
  conversationStarter: string;
  emoji: string;
  islandId: string;
  category: GuideCategory;
};

export const CHALLENGES: Challenge[] = [
  {
    id: "validated-idea",
    title: "The First Signal",
    prompt: "Find a founder who validated their idea before building anything",
    experienceLabel: "Validated an idea before building",
    conversationStarter: "How did you know people actually wanted it — before you built it?",
    emoji: "💡",
    islandId: "idea-cove",
    category: "Starting",
  },
  {
    id: "shipped-mvp",
    title: "The Maiden Voyage",
    prompt: "Find a founder who shipped a scrappy first version they were almost embarrassed by",
    experienceLabel: "Shipped a scrappy first version",
    conversationStarter: "What did you cut from v1 — and what do you wish you'd cut?",
    emoji: "🚀",
    islandId: "launch-beach",
    category: "Building",
  },
  {
    id: "failed-launch",
    title: "The Shipwreck",
    prompt: "Find a founder who recovered from a failed launch",
    experienceLabel: "Recovered from a failed launch",
    conversationStarter: "What was the moment you realized the launch had flopped — and what did you do next?",
    emoji: "🌊",
    islandId: "launch-beach",
    category: "Recovering from failure",
  },
  {
    id: "unpaid-customer",
    title: "The First Believer",
    prompt: "Find someone who landed a customer without paid marketing",
    experienceLabel: "Landed customers without paid marketing",
    conversationStarter: "Where did your first real customer actually come from?",
    emoji: "🧲",
    islandId: "customer-jungle",
    category: "Finding customers",
  },
  {
    id: "enterprise-client",
    title: "The Big Game",
    prompt: "Find a founder who landed their first enterprise client",
    experienceLabel: "Landed a first enterprise client",
    conversationStarter: "How long did the deal really take, and what almost killed it?",
    emoji: "🏢",
    islandId: "customer-jungle",
    category: "Finding customers",
  },
  {
    id: "raised-funding",
    title: "The Summit Push",
    prompt: "Find a founder who raised their first round of funding",
    experienceLabel: "Raised a round of funding",
    conversationStarter: "What do you know now about fundraising that no blog post told you?",
    emoji: "⛰️",
    islandId: "funding-mountain",
    category: "Fundraising",
  },
  {
    id: "bootstrapped",
    title: "The Self-Made Trail",
    prompt: "Find a bootstrapped founder who grew without outside capital",
    experienceLabel: "Bootstrapped without outside capital",
    conversationStarter: "What did bootstrapping force you to do differently — and better?",
    emoji: "🥾",
    islandId: "funding-mountain",
    category: "Fundraising",
  },
  {
    id: "pivoted",
    title: "The Course Correction",
    prompt: "Find a founder who pivoted their business",
    experienceLabel: "Pivoted the business",
    conversationStarter: "What signal finally convinced you to pivot — and do you wish you'd moved sooner?",
    emoji: "🔄",
    islandId: "pivot-valley",
    category: "Pivoting",
  },
  {
    id: "first-hire",
    title: "The First Recruit",
    prompt: "Find someone who hired their first employee",
    experienceLabel: "Hired a first employee",
    conversationStarter: "How did you know it was time to hire — and how did you pick the person?",
    emoji: "🤝",
    islandId: "team-village",
    category: "Hiring",
  },
  {
    id: "built-community",
    title: "The Gathering",
    prompt: "Find a founder who built an engaged community",
    experienceLabel: "Built an engaged community",
    conversationStarter: "What made people show up again — not just once?",
    emoji: "🔥",
    islandId: "growth-peak",
    category: "Growing",
  },
  {
    id: "changed-pricing",
    title: "The Price of Courage",
    prompt: "Find a founder who successfully changed their pricing",
    experienceLabel: "Successfully changed pricing",
    conversationStarter: "What actually happened when you raised prices — versus what you feared?",
    emoji: "🏷️",
    islandId: "growth-peak",
    category: "Growing",
  },
  {
    id: "reached-profitability",
    title: "The High Ground",
    prompt: "Find someone who reached profitability",
    experienceLabel: "Reached profitability",
    conversationStarter: "What did you stop doing on the way to profitability?",
    emoji: "🌄",
    islandId: "growth-peak",
    category: "Growing",
  },
  {
    id: "burnout",
    title: "The Long Night",
    prompt: "Find a founder who has dealt with founder burnout",
    experienceLabel: "Dealt with founder burnout",
    conversationStarter: "What did burnout actually look like for you, and what pulled you out?",
    emoji: "🌅",
    islandId: "burnout-bay",
    category: "Founder wellbeing",
  },
];

export const challengeById = (id: string) => CHALLENGES.find((c) => c.id === id);

export const FOUNDER_STAGES = [
  "Idea stage",
  "Building the MVP",
  "Launched",
  "Early traction",
  "Growing",
  "Scaling",
  "Serial founder",
] as const;

export const INDUSTRIES = [
  "SaaS",
  "AI / ML",
  "Fintech",
  "Health",
  "E-commerce",
  "Consumer",
  "Marketplace",
  "EdTech",
  "Climate",
  "Hardware",
  "Creator economy",
  "Services",
  "Other",
] as const;
