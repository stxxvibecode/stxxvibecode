import { getDb } from "./db";
import { CHALLENGES } from "./challenges";
import { createFounder, resetAll, PublicFounder } from "./store";

type SeedFounder = {
  name: string;
  company: string;
  industry: string;
  stage: string;
  emoji: string;
  color: string;
  navigated: string[];
  facing: string[];
  wishIKnew: string;
};

const SEED_FOUNDERS: SeedFounder[] = [
  { name: "Maya Okafor", company: "Loopline", industry: "SaaS", stage: "Growing", emoji: "🦜", color: "coral", navigated: ["pivoted", "raised-funding", "first-hire"], facing: ["changed-pricing"], wishIKnew: "Investors fund momentum, not ideas. Build the momentum first." },
  { name: "Diego Fuentes", company: "Harvest Route", industry: "Marketplace", stage: "Early traction", emoji: "🥭", color: "sunshine", navigated: ["unpaid-customer", "validated-idea"], facing: ["raised-funding", "first-hire"], wishIKnew: "Your first ten customers will tell you everything if you actually listen." },
  { name: "Priya Raman", company: "Nightlight Health", industry: "Health", stage: "Scaling", emoji: "🌙", color: "orchid", navigated: ["raised-funding", "enterprise-client", "first-hire", "burnout"], facing: ["built-community"], wishIKnew: "Enterprise deals die in procurement, not in the demo." },
  { name: "Tomás Lindgren", company: "Brightsail", industry: "Fintech", stage: "Launched", emoji: "⛵", color: "lagoon", navigated: ["failed-launch", "shipped-mvp"], facing: ["unpaid-customer", "burnout"], wishIKnew: "A quiet launch isn't failure — it's the beginning of distribution work." },
  { name: "Amara Diallo", company: "Kiosk Collective", industry: "E-commerce", stage: "Growing", emoji: "🛖", color: "palm", navigated: ["bootstrapped", "reached-profitability", "changed-pricing"], facing: ["first-hire"], wishIKnew: "Profit is a design decision, not a milestone that happens to you." },
  { name: "Jonas Weber", company: "Plainstack", industry: "SaaS", stage: "Early traction", emoji: "🧱", color: "teal", navigated: ["shipped-mvp", "unpaid-customer"], facing: ["raised-funding"], wishIKnew: "Ship the ugly version. Your standards are not your customers' standards." },
  { name: "Lena Kowalski", company: "Fieldnotes AI", industry: "AI / ML", stage: "Building the MVP", emoji: "📓", color: "coral", navigated: ["validated-idea"], facing: ["shipped-mvp", "unpaid-customer"], wishIKnew: "Fifty conversations taught me more than five hundred landing-page visits." },
  { name: "Rafael Mendes", company: "Cadência", industry: "Creator economy", stage: "Growing", emoji: "🎸", color: "sunshine", navigated: ["built-community", "burnout", "bootstrapped"], facing: ["changed-pricing"], wishIKnew: "Community grows at the speed of trust, and trust grows at the speed of showing up." },
  { name: "Ingrid Solberg", company: "Fjord Analytics", industry: "SaaS", stage: "Scaling", emoji: "🏔️", color: "lagoon", navigated: ["raised-funding", "enterprise-client", "changed-pricing", "first-hire"], facing: ["burnout"], wishIKnew: "Doubling prices lost us two customers and doubled revenue. Fear is expensive." },
  { name: "Kwame Asante", company: "Sunpath Energy", industry: "Climate", stage: "Launched", emoji: "☀️", color: "palm", navigated: ["pivoted", "validated-idea"], facing: ["raised-funding", "enterprise-client"], wishIKnew: "The pivot wasn't the failure. Waiting eight months to admit it was." },
  { name: "Hana Yoshida", company: "Teacup Studio", industry: "Consumer", stage: "Early traction", emoji: "🍵", color: "orchid", navigated: ["shipped-mvp", "failed-launch", "unpaid-customer"], facing: ["built-community"], wishIKnew: "Launch day is a media event. Traction is a habit." },
  { name: "Omar El-Sayed", company: "Ledgerly", industry: "Fintech", stage: "Growing", emoji: "🧾", color: "teal", navigated: ["bootstrapped", "first-hire", "reached-profitability"], facing: ["enterprise-client"], wishIKnew: "Hire for the job you have, not the org chart you dream about." },
  { name: "Sofia Petrov", company: "Meadow Learning", industry: "EdTech", stage: "Launched", emoji: "🦋", color: "coral", navigated: ["failed-launch", "pivoted"], facing: ["unpaid-customer", "built-community"], wishIKnew: "Teachers didn't want more software. They wanted fewer tabs." },
  { name: "Nate Callahan", company: "Driftwood Labs", industry: "Hardware", stage: "Building the MVP", emoji: "🔧", color: "lagoon", navigated: ["raised-funding", "burnout"], facing: ["shipped-mvp", "first-hire"], wishIKnew: "Hardware timelines: take your estimate, double it, then add a boat delay." },
  { name: "Zainab Hussein", company: "Souk Digital", industry: "Marketplace", stage: "Growing", emoji: "🧿", color: "sunshine", navigated: ["unpaid-customer", "built-community", "changed-pricing"], facing: ["raised-funding"], wishIKnew: "Supply side first. Demand follows inventory, not the other way around." },
  { name: "Felix Andersson", company: "Quietwork", industry: "SaaS", stage: "Early traction", emoji: "🎧", color: "orchid", navigated: ["burnout", "shipped-mvp"], facing: ["reached-profitability", "changed-pricing"], wishIKnew: "I scheduled rest like a meeting. It was the only way it happened." },
  { name: "Carmen Reyes", company: "Tidal Foods", industry: "Consumer", stage: "Scaling", emoji: "🌮", color: "palm", navigated: ["enterprise-client", "reached-profitability", "first-hire", "raised-funding"], facing: ["burnout"], wishIKnew: "Retail buyers say no three times before they say yes. Keep showing up." },
  { name: "Arjun Mehta", company: "Stackform", industry: "AI / ML", stage: "Launched", emoji: "🤖", color: "teal", navigated: ["validated-idea", "shipped-mvp", "raised-funding"], facing: ["enterprise-client", "first-hire"], wishIKnew: "Demos impress. Pilots convert. Push for the pilot in the first call." },
  { name: "Bea Duarte", company: "Casa Verde", industry: "Climate", stage: "Idea stage", emoji: "🌿", color: "coral", navigated: [], facing: ["validated-idea", "shipped-mvp"], wishIKnew: "Still collecting lessons — that's why I'm here." },
  { name: "Viktor Novak", company: "Northbeam Games", industry: "Consumer", stage: "Growing", emoji: "🎲", color: "lagoon", navigated: ["built-community", "failed-launch", "bootstrapped"], facing: ["changed-pricing", "first-hire"], wishIKnew: "Our community saved a game our launch had killed." },
];

type LessonSeed = { whatTheyDid: string; biggestLesson: string; doDifferently: string };

const LESSON_POOL: Record<string, LessonSeed[]> = {
  "validated-idea": [
    {
      whatTheyDid: "Ran 40 problem interviews and pre-sold a concierge version before writing any code.",
      biggestLesson: "People lie to be polite, but they never lie with their wallet. Ask for money early — even a small deposit changes the whole conversation.",
      doDifferently: "Would have charged from interview #5 instead of waiting until #30.",
    },
    {
      whatTheyDid: "Built a fake-door landing page and drove 200 visitors to it from founder communities.",
      biggestLesson: "Measure clicks on the pricing page, not signups on the waitlist. Intent shows up where money is mentioned.",
      doDifferently: "Would have talked to the 12 people who clicked 'buy' the same day instead of a week later.",
    },
  ],
  "shipped-mvp": [
    {
      whatTheyDid: "Cut the roadmap to a single workflow and shipped in three weeks with a manual backend.",
      biggestLesson: "If the first version doesn't embarrass you a little, you waited too long. The market's feedback is worth more than your polish.",
      doDifferently: "Would have shipped without the settings page — nobody opened it for two months.",
    },
    {
      whatTheyDid: "Faked the automation: the 'AI' was the founders answering requests by hand for the first month.",
      biggestLesson: "Do things that don't scale until you know exactly what's worth scaling. Manual work is the cheapest user research there is.",
      doDifferently: "Would have kept the manual layer even longer — automating too early froze the product shape.",
    },
  ],
  "failed-launch": [
    {
      whatTheyDid: "Launched to crickets, then spent six weeks interviewing the users who churned in the first day.",
      biggestLesson: "A failed launch is data with feelings attached. Strip the feelings, keep the data, relaunch to a sharper audience.",
      doDifferently: "Would have launched to 50 warm users first instead of the whole internet at once.",
    },
    {
      whatTheyDid: "Rebuilt onboarding around the one feature people actually used and relaunched quietly three months later.",
      biggestLesson: "The product wasn't dead — the story was. Same code, new narrative, completely different reception.",
      doDifferently: "Would have told the team the honest numbers immediately instead of protecting morale for two weeks.",
    },
  ],
  "unpaid-customer": [
    {
      whatTheyDid: "Answered questions in niche communities for months and let the product show up in the signature, not the pitch.",
      biggestLesson: "Being genuinely useful in public is a distribution channel. People buy from the person who already helped them.",
      doDifferently: "Would have started the community work before the product existed, not after.",
    },
    {
      whatTheyDid: "Turned every early customer into a case study and asked each one for exactly two introductions.",
      biggestLesson: "Referrals aren't luck — they're a process. Ask specifically, ask at the moment of delight, and make it effortless.",
      doDifferently: "Would have systematized the ask from customer #1 instead of customer #20.",
    },
  ],
  "enterprise-client": [
    {
      whatTheyDid: "Landed a Fortune 500 pilot by starting with one team's painful spreadsheet instead of a company-wide pitch.",
      biggestLesson: "Enterprises don't buy products, they buy de-risked decisions. Your champion needs slides to defend the choice internally — write them for them.",
      doDifferently: "Would have asked about security review and procurement timelines in the first call, not month four.",
    },
    {
      whatTheyDid: "Priced the pilot high enough to be taken seriously and scoped it to a 6-week win.",
      biggestLesson: "A free pilot signals a free product. Charging for the pilot got us more internal attention, not less.",
      doDifferently: "Would have defined the success metric in writing before starting — the goalposts moved twice.",
    },
  ],
  "raised-funding": [
    {
      whatTheyDid: "Ran the raise like a sprint: 60 investor conversations compressed into three weeks to create real deadline pressure.",
      biggestLesson: "Fundraising is momentum theater. Parallel conversations create urgency; sequential ones create months of polite maybes.",
      doDifferently: "Would have built the investor relationships six months before needing the money.",
    },
    {
      whatTheyDid: "Got 40 rejections, rewrote the narrative around the one slide investors kept photographing, and closed the round in two weeks.",
      biggestLesson: "Investors don't reject companies, they reject stories. Watch what makes them lean in and rebuild the deck around that moment.",
      doDifferently: "Would have asked every 'no' for the real reason — the two who answered honestly were worth more than an accelerator.",
    },
  ],
  bootstrapped: [
    {
      whatTheyDid: "Kept day jobs for a year, charged from day one, and let revenue set the hiring pace.",
      biggestLesson: "Constraints are a strategy. Every feature had to pay rent, which meant we never built the wrong thing for long.",
      doDifferently: "Would have raised prices a year earlier — underpricing was our biggest source of stress, not freedom.",
    },
    {
      whatTheyDid: "Turned down a term sheet and grew 2x a year on customer revenue instead.",
      biggestLesson: "Funding is a tool, not a trophy. The question isn't 'can we raise' — it's 'what would we actually do with it that customers wouldn't fund'.",
      doDifferently: "Would have hired the first support person sooner. Bootstrapping the finances shouldn't mean bootstrapping your sleep.",
    },
  ],
  pivoted: [
    {
      whatTheyDid: "Killed the original product when one internal tool got more love than the thing customers were paying for.",
      biggestLesson: "Watch what users pull out of your hands, not what they politely accept. The pivot was hiding inside the product all along.",
      doDifferently: "Would have set a kill metric on day one — we ignored six months of flat retention because we had no line in the sand.",
    },
    {
      whatTheyDid: "Kept the technology, changed the customer: same engine, aimed at an industry that was desperate instead of curious.",
      biggestLesson: "A pivot rarely means new code. It usually means a new buyer. Re-ask 'who is desperate for this' before rebuilding anything.",
      doDifferently: "Would have told existing customers earlier — the honest ones became design partners for the new direction.",
    },
  ],
  "first-hire": [
    {
      whatTheyDid: "Hired the first employee only after documenting two weeks of my own time and finding 60% was repeatable work.",
      biggestLesson: "Hire for the bottleneck you can describe, not the title you can imagine. The job spec wrote itself from my calendar.",
      doDifferently: "Would have done paid trial projects instead of interviews — one afternoon of real work beats five conversations.",
    },
    {
      whatTheyDid: "Made the first hire a generalist who had worked at a company one stage ahead of us.",
      biggestLesson: "Your first hire sets the culture more than any values doc. Everyone after them is calibrated against them.",
      doDifferently: "Would have written down what 'great in 90 days' looked like before they started, not during.",
    },
  ],
  "built-community": [
    {
      whatTheyDid: "Started a weekly show-and-tell call with seven users and kept it running for two years straight.",
      biggestLesson: "Consistency beats scale. Seven people who feel seen become your evangelists; seven thousand lurkers become nothing.",
      doDifferently: "Would have handed hosting duties to members sooner — the community became real when it stopped being ours.",
    },
    {
      whatTheyDid: "Made customers the heroes: every case study, launch post and event put a member on stage instead of the brand.",
      biggestLesson: "A community isn't an audience for your content — it's a stage for theirs. Build the stage, then get out of the way.",
      doDifferently: "Would have started rituals (weekly wins thread, monthly demo day) from week one instead of improvising for a year.",
    },
  ],
  "changed-pricing": [
    {
      whatTheyDid: "Tripled prices for new customers overnight and grandfathered existing ones for a year.",
      biggestLesson: "The customers who complain loudest about price were never going to fund the business anyway. The right customers negotiated, then paid.",
      doDifferently: "Would have anchored on value metrics (per seat → per outcome) instead of just moving the number.",
    },
    {
      whatTheyDid: "Ran a pricing interview with 20 customers asking what they'd pay reluctantly, happily, and never.",
      biggestLesson: "Pricing is a product feature you can A/B test with conversations. We were 4x under the 'reluctant' number.",
      doDifferently: "Would have revisited pricing every six months on the calendar — fear kept postponing it indefinitely.",
    },
  ],
  "reached-profitability": [
    {
      whatTheyDid: "Cut three 'strategic' projects, focused on the one segment with 90% retention, and hit profitability in two quarters.",
      biggestLesson: "Profitability came from subtraction, not addition. Every 'no' to a shiny segment was a 'yes' to margin.",
      doDifferently: "Would have looked at unit economics per segment a year earlier — the data was there, we just weren't looking.",
    },
    {
      whatTheyDid: "Set a 'default alive' date and reviewed burn against it in every single weekly meeting.",
      biggestLesson: "Profitability is a habit of a hundred small decisions, not one big cost cut. Making it visible weekly changed how everyone spent.",
      doDifferently: "Would have celebrated it more — the team hit a historic milestone and we just… kept working.",
    },
  ],
  burnout: [
    {
      whatTheyDid: "Hit a wall after 18 months of seven-day weeks, took a forced three-week break, and rebuilt the calendar from zero.",
      biggestLesson: "Burnout doesn't announce itself — it disguises itself as 'just one more push'. The company didn't collapse when I rested. That was the lesson.",
      doDifferently: "Would have told my cofounder at month twelve instead of performing fine-ness for six more.",
    },
    {
      whatTheyDid: "Started therapy, put hard edges on the workday, and made one full day a week untouchable.",
      biggestLesson: "You are the company's most critical infrastructure. Nobody audits the founder's uptime until it fails.",
      doDifferently: "Would have found founder friends earlier — the people who understand without explanation are the actual safety net.",
    },
  ],
};

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

export function seedDemo() {
  const db = getDb();
  resetAll();

  const founders: PublicFounder[] = SEED_FOUNDERS.map((f) =>
    createFounder({
      name: f.name,
      company: f.company,
      industry: f.industry,
      stage: f.stage,
      wishIKnew: f.wishIKnew,
      avatarEmoji: f.emoji,
      avatarColor: f.color,
      navigated: f.navigated,
      facing: f.facing,
    })
  );
  const byName = new Map(founders.map((f) => [f.name, f]));

  const insertConnection = db.prepare(
    `INSERT INTO connections (id, seeker_id, matched_id, challenge_id, status, what_they_did, biggest_lesson, do_differently, attribution, created_at, confirmed_at, completed_at)
     VALUES (?, ?, ?, ?, 'completed', ?, ?, ?, ?, ?, ?, ?)`
  );
  const completeAssignment = db.prepare(
    "UPDATE assignments SET status = 'completed' WHERE founder_id = ? AND challenge_id = ?"
  );

  const now = Date.now();
  let lessonIdx = 0;
  const connectionIds: string[] = [];
  const teacherUse = new Map<string, number>();

  // Leave a few founders untouched so the demo has people mid-journey.
  const untouched = new Set(["Bea Duarte", "Lena Kowalski", "Nate Callahan"]);
  const totalVariants = CHALLENGES.reduce(
    (sum, c) => sum + (LESSON_POOL[c.id]?.length ?? 0),
    0
  );

  // Walk challenge by challenge so every lesson variant appears exactly once
  // across the guide — each becomes one completed connection.
  for (const challenge of CHALLENGES) {
    const pool = LESSON_POOL[challenge.id] ?? [];
    const seekers = (
      db
        .prepare(
          "SELECT founder_id FROM assignments WHERE challenge_id = ? AND status = 'active'"
        )
        .all(challenge.id) as { founder_id: string }[]
    )
      .map((r) => founders.find((f) => f.id === r.founder_id)!)
      .filter((f) => !untouched.has(f.name));

    let variant = 0;
    for (const seeker of seekers) {
      if (variant >= pool.length) break;
      const teachers = founders.filter(
        (t) =>
          t.id !== seeker.id &&
          t.navigated.includes(challenge.id) &&
          (teacherUse.get(t.id) ?? 0) < 4
      );
      if (teachers.length === 0) break;
      const teacher = pick(teachers, lessonIdx);
      teacherUse.set(teacher.id, (teacherUse.get(teacher.id) ?? 0) + 1);

      const lesson = pool[variant];
      const id = `seed-${challenge.id}-${variant}`;
      const completedAt = now - (totalVariants - connectionIds.length) * 4 * 60_000;
      insertConnection.run(
        id,
        seeker.id,
        teacher.id,
        challenge.id,
        lesson.whatTheyDid,
        lesson.biggestLesson,
        lesson.doDifferently,
        lessonIdx % 4 === 0 ? "anonymous" : "attributed",
        completedAt - 10 * 60_000,
        completedAt - 5 * 60_000,
        completedAt
      );
      completeAssignment.run(seeker.id, challenge.id);
      connectionIds.push(id);
      variant++;
      lessonIdx++;
    }
  }

  // Scatter bookmarks so the guide has "most saved" signal.
  const insertBookmark = db.prepare(
    "INSERT OR IGNORE INTO bookmarks (founder_id, connection_id, created_at) VALUES (?, ?, ?)"
  );
  founders.forEach((f, fi) => {
    const count = fi % 4; // 0-3 bookmarks per founder
    for (let b = 0; b < count; b++) {
      const conn = connectionIds[(fi * 3 + b * 5) % connectionIds.length];
      if (conn) insertBookmark.run(f.id, conn, now - b * 60_000);
    }
  });

  db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('initialized', '1')").run();
}

/** Seed demo data once on first boot; a later "reset to clean" stays clean. */
export function ensureBootstrapped() {
  const db = getDb();
  const initialized = db
    .prepare("SELECT value FROM meta WHERE key = 'initialized'")
    .get() as { value: string } | undefined;
  if (!initialized) {
    seedDemo();
  }
}

export function resetClean() {
  const db = getDb();
  resetAll();
  db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('initialized', '1')").run();
}
