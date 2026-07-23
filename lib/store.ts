import { getDb, FounderRow, ConnectionRow } from "./db";
import { CHALLENGES, challengeById, GuideCategory } from "./challenges";
import { ISLAND_AREAS } from "./islands";
import { newId, newFounderCode } from "./ids";
import { publish } from "./events";

export type NewFounderInput = {
  name: string;
  company: string;
  industry: string;
  stage: string;
  wishIKnew: string;
  avatarEmoji: string;
  avatarColor: string;
  navigated: string[];
  facing: string[];
};

export type PublicFounder = {
  id: string;
  code: string;
  name: string;
  company: string;
  industry: string;
  stage: string;
  wishIKnew: string;
  avatarEmoji: string;
  avatarColor: string;
  navigated: string[];
  facing: string[];
};

const ASSIGNMENT_SIZE = 6;

export function toPublicFounder(row: FounderRow): PublicFounder {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT challenge_id, kind FROM founder_challenges WHERE founder_id = ?"
    )
    .all(row.id) as { challenge_id: string; kind: string }[];
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    company: row.company,
    industry: row.industry,
    stage: row.stage,
    wishIKnew: row.wish_i_knew,
    avatarEmoji: row.avatar_emoji,
    avatarColor: row.avatar_color,
    navigated: rows.filter((r) => r.kind === "navigated").map((r) => r.challenge_id),
    facing: rows.filter((r) => r.kind === "facing").map((r) => r.challenge_id),
  };
}

/**
 * Pick a personalized hunt: skip challenges the founder has already navigated,
 * favor what they're currently facing (so they learn from someone who solved it)
 * and what the room can actually answer, and spread picks across island areas.
 */
export function pickAssignments(
  navigated: string[],
  facing: string[],
  answerableChallengeIds: Set<string>
): string[] {
  const candidates = CHALLENGES.filter((c) => !navigated.includes(c.id)).map(
    (c) => ({
      challenge: c,
      score:
        (facing.includes(c.id) ? 3 : 0) +
        (answerableChallengeIds.has(c.id) ? 2 : 0) +
        Math.random(),
    })
  );
  candidates.sort((a, b) => b.score - a.score);

  const picked: string[] = [];
  const usedAreas = new Set<string>();
  for (const { challenge } of candidates) {
    if (picked.length >= ASSIGNMENT_SIZE) break;
    if (usedAreas.has(challenge.islandId)) continue;
    picked.push(challenge.id);
    usedAreas.add(challenge.islandId);
  }
  for (const { challenge } of candidates) {
    if (picked.length >= ASSIGNMENT_SIZE) break;
    if (!picked.includes(challenge.id)) picked.push(challenge.id);
  }
  return picked;
}

export function createFounder(input: NewFounderInput): PublicFounder {
  const db = getDb();
  const id = newId();
  const code = newFounderCode(
    (c) => !!db.prepare("SELECT 1 FROM founders WHERE code = ?").get(c)
  );

  const answerable = new Set<string>(
    (
      db
        .prepare(
          "SELECT DISTINCT challenge_id FROM founder_challenges WHERE kind = 'navigated'"
        )
        .all() as { challenge_id: string }[]
    ).map((r) => r.challenge_id)
  );
  const assignments = pickAssignments(input.navigated, input.facing, answerable);

  const insert = db.transaction(() => {
    db.prepare(
      `INSERT INTO founders (id, code, name, company, industry, stage, wish_i_knew, avatar_emoji, avatar_color, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      code,
      input.name,
      input.company,
      input.industry,
      input.stage,
      input.wishIKnew,
      input.avatarEmoji,
      input.avatarColor,
      Date.now()
    );
    const fc = db.prepare(
      "INSERT OR IGNORE INTO founder_challenges (founder_id, challenge_id, kind) VALUES (?, ?, ?)"
    );
    for (const cid of input.navigated) fc.run(id, cid, "navigated");
    for (const cid of input.facing) fc.run(id, cid, "facing");
    const asn = db.prepare(
      "INSERT INTO assignments (founder_id, challenge_id, status) VALUES (?, ?, 'active')"
    );
    for (const cid of assignments) asn.run(id, cid);
  });
  insert();

  const founder = toPublicFounder(
    db.prepare("SELECT * FROM founders WHERE id = ?").get(id) as FounderRow
  );
  publish({
    type: "founder:joined",
    payload: { name: founder.name, company: founder.company },
  });
  return founder;
}

export function getFounderById(id: string): FounderRow | undefined {
  return getDb().prepare("SELECT * FROM founders WHERE id = ?").get(id) as
    | FounderRow
    | undefined;
}

export function getFounderByCode(code: string): FounderRow | undefined {
  return getDb()
    .prepare("SELECT * FROM founders WHERE code = ? COLLATE NOCASE")
    .get(code.trim()) as FounderRow | undefined;
}

export function searchFounders(query: string, limit = 12): PublicFounder[] {
  const rows = getDb()
    .prepare(
      `SELECT * FROM founders
       WHERE name LIKE ? COLLATE NOCASE OR company LIKE ? COLLATE NOCASE
       ORDER BY name LIMIT ?`
    )
    .all(`%${query.trim()}%`, `%${query.trim()}%`, limit) as FounderRow[];
  return rows.map(toPublicFounder);
}

// ---------- connections ----------

export type ConnectionView = {
  id: string;
  status: ConnectionRow["status"];
  challengeId: string;
  attribution: ConnectionRow["attribution"];
  whatTheyDid: string;
  biggestLesson: string;
  doDifferently: string;
  createdAt: number;
  completedAt: number | null;
  seeker: { id: string; name: string; company: string; avatarEmoji: string; avatarColor: string };
  matched: { id: string; name: string; company: string; avatarEmoji: string; avatarColor: string };
};

function connectionView(row: ConnectionRow): ConnectionView {
  const seeker = getFounderById(row.seeker_id)!;
  const matched = getFounderById(row.matched_id)!;
  const brief = (f: FounderRow) => ({
    id: f.id,
    name: f.name,
    company: f.company,
    avatarEmoji: f.avatar_emoji,
    avatarColor: f.avatar_color,
  });
  return {
    id: row.id,
    status: row.status,
    challengeId: row.challenge_id,
    attribution: row.attribution,
    whatTheyDid: row.what_they_did,
    biggestLesson: row.biggest_lesson,
    doDifferently: row.do_differently,
    createdAt: row.created_at,
    completedAt: row.completed_at,
    seeker: brief(seeker),
    matched: brief(matched),
  };
}

export function getConnection(id: string): ConnectionView | null {
  const row = getDb().prepare("SELECT * FROM connections WHERE id = ?").get(id) as
    | ConnectionRow
    | undefined;
  return row ? connectionView(row) : null;
}

export function requestConnection(
  seekerId: string,
  matchedId: string,
  challengeId: string
): { ok: true; connection: ConnectionView } | { ok: false; error: string } {
  const db = getDb();
  if (seekerId === matchedId) {
    return { ok: false, error: "You can't complete a challenge with yourself — go meet someone!" };
  }
  if (!challengeById(challengeId)) return { ok: false, error: "Unknown challenge" };
  const assignment = db
    .prepare("SELECT status FROM assignments WHERE founder_id = ? AND challenge_id = ?")
    .get(seekerId, challengeId) as { status: string } | undefined;
  if (!assignment) return { ok: false, error: "That challenge isn't part of your hunt" };
  if (assignment.status === "completed") {
    return { ok: false, error: "You've already completed this challenge" };
  }
  const existing = db
    .prepare(
      `SELECT * FROM connections
       WHERE seeker_id = ? AND challenge_id = ? AND status IN ('pending', 'confirmed')`
    )
    .get(seekerId, challengeId) as ConnectionRow | undefined;
  if (existing) {
    // Re-use the in-flight request instead of stacking duplicates.
    return { ok: true, connection: connectionView(existing) };
  }

  const id = newId();
  db.prepare(
    `INSERT INTO connections (id, seeker_id, matched_id, challenge_id, status, created_at)
     VALUES (?, ?, ?, ?, 'pending', ?)`
  ).run(id, seekerId, matchedId, challengeId, Date.now());
  const row = db.prepare("SELECT * FROM connections WHERE id = ?").get(id) as ConnectionRow;
  const view = connectionView(row);
  publish({
    type: "connection:requested",
    targetFounderId: matchedId,
    payload: { connection: view },
  });
  return { ok: true, connection: view };
}

export function respondToConnection(
  connectionId: string,
  matchedId: string,
  accept: boolean
): { ok: true; connection: ConnectionView } | { ok: false; error: string } {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM connections WHERE id = ?")
    .get(connectionId) as ConnectionRow | undefined;
  if (!row) return { ok: false, error: "Connection not found" };
  if (row.matched_id !== matchedId) return { ok: false, error: "Only the matched founder can confirm" };
  if (row.status !== "pending") return { ok: false, error: "This request was already handled" };

  const status = accept ? "confirmed" : "declined";
  db.prepare("UPDATE connections SET status = ?, confirmed_at = ? WHERE id = ?").run(
    status,
    Date.now(),
    connectionId
  );
  const updated = db.prepare("SELECT * FROM connections WHERE id = ?").get(connectionId) as ConnectionRow;
  const view = connectionView(updated);
  publish({
    type: accept ? "connection:confirmed" : "connection:declined",
    targetFounderId: row.seeker_id,
    payload: { connection: view },
  });
  return { ok: true, connection: view };
}

export function completeConnection(
  connectionId: string,
  seekerId: string,
  reflections: {
    whatTheyDid: string;
    biggestLesson: string;
    doDifferently: string;
    attribution: "attributed" | "anonymous";
  }
): { ok: true; connection: ConnectionView } | { ok: false; error: string } {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM connections WHERE id = ?")
    .get(connectionId) as ConnectionRow | undefined;
  if (!row) return { ok: false, error: "Connection not found" };
  if (row.seeker_id !== seekerId) return { ok: false, error: "Only the seeker can record the lesson" };
  if (row.status !== "confirmed") {
    return { ok: false, error: "The match needs to be confirmed before recording the lesson" };
  }
  if (!reflections.biggestLesson.trim()) {
    return { ok: false, error: "Capture the biggest lesson — that's the treasure" };
  }

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE connections
       SET status = 'completed', what_they_did = ?, biggest_lesson = ?, do_differently = ?, attribution = ?, completed_at = ?
       WHERE id = ?`
    ).run(
      reflections.whatTheyDid.trim(),
      reflections.biggestLesson.trim(),
      reflections.doDifferently.trim(),
      reflections.attribution,
      Date.now(),
      connectionId
    );
    db.prepare(
      "UPDATE assignments SET status = 'completed' WHERE founder_id = ? AND challenge_id = ?"
    ).run(seekerId, row.challenge_id);
  });
  tx();

  const updated = db.prepare("SELECT * FROM connections WHERE id = ?").get(connectionId) as ConnectionRow;
  const view = connectionView(updated);
  const challenge = challengeById(row.challenge_id)!;
  publish({
    type: "lesson:added",
    payload: {
      category: challenge.category,
      islandId: challenge.islandId,
      lesson: lessonFromConnection(updated),
    },
  });
  return { ok: true, connection: view };
}

// ---------- lessons / guide ----------

export type Lesson = {
  connectionId: string;
  challengeId: string;
  challengeTitle: string;
  category: GuideCategory;
  islandId: string;
  whatTheyDid: string;
  biggestLesson: string;
  doDifferently: string;
  /** null when the teacher chose to stay anonymous */
  teacher: { name: string; company: string; avatarEmoji: string; avatarColor: string } | null;
  collectorName: string;
  completedAt: number;
  bookmarkCount: number;
};

function lessonFromConnection(row: ConnectionRow): Lesson {
  const challenge = challengeById(row.challenge_id)!;
  const matched = getFounderById(row.matched_id);
  const seeker = getFounderById(row.seeker_id);
  const bookmarkCount = (
    getDb()
      .prepare("SELECT COUNT(*) AS n FROM bookmarks WHERE connection_id = ?")
      .get(row.id) as { n: number }
  ).n;
  return {
    connectionId: row.id,
    challengeId: row.challenge_id,
    challengeTitle: challenge.title,
    category: challenge.category,
    islandId: challenge.islandId,
    whatTheyDid: row.what_they_did,
    biggestLesson: row.biggest_lesson,
    doDifferently: row.do_differently,
    teacher:
      row.attribution === "anonymous" || !matched
        ? null
        : {
            name: matched.name,
            company: matched.company,
            avatarEmoji: matched.avatar_emoji,
            avatarColor: matched.avatar_color,
          },
    collectorName: seeker?.name ?? "A founder",
    completedAt: row.completed_at ?? row.created_at,
    bookmarkCount,
  };
}

export function listLessons(): Lesson[] {
  const rows = getDb()
    .prepare("SELECT * FROM connections WHERE status = 'completed' ORDER BY completed_at DESC")
    .all() as ConnectionRow[];
  return rows.map(lessonFromConnection);
}

export function listBookmarkedConnectionIds(founderId: string): string[] {
  return (
    getDb()
      .prepare("SELECT connection_id FROM bookmarks WHERE founder_id = ?")
      .all(founderId) as { connection_id: string }[]
  ).map((r) => r.connection_id);
}

export function toggleBookmark(founderId: string, connectionId: string): boolean {
  const db = getDb();
  const existing = db
    .prepare("SELECT 1 FROM bookmarks WHERE founder_id = ? AND connection_id = ?")
    .get(founderId, connectionId);
  if (existing) {
    db.prepare("DELETE FROM bookmarks WHERE founder_id = ? AND connection_id = ?").run(
      founderId,
      connectionId
    );
    return false;
  }
  db.prepare(
    "INSERT INTO bookmarks (founder_id, connection_id, created_at) VALUES (?, ?, ?)"
  ).run(founderId, connectionId, Date.now());
  return true;
}

// ---------- me ----------

export function getMe(founderId: string) {
  const db = getDb();
  const row = getFounderById(founderId);
  if (!row) return null;
  const founder = toPublicFounder(row);

  const assignments = (
    db
      .prepare("SELECT challenge_id, status FROM assignments WHERE founder_id = ?")
      .all(founderId) as { challenge_id: string; status: "active" | "completed" }[]
  ).map((a) => ({ challengeId: a.challenge_id, status: a.status }));

  const unlockedAreaIds = [
    ...new Set(
      assignments
        .filter((a) => a.status === "completed")
        .map((a) => challengeById(a.challengeId)!.islandId)
    ),
  ];

  const pendingRequests = (
    db
      .prepare(
        "SELECT * FROM connections WHERE matched_id = ? AND status = 'pending' ORDER BY created_at"
      )
      .all(founderId) as ConnectionRow[]
  ).map(connectionView);

  const awaitingReflection = (
    db
      .prepare(
        "SELECT * FROM connections WHERE seeker_id = ? AND status = 'confirmed' ORDER BY confirmed_at"
      )
      .all(founderId) as ConnectionRow[]
  ).map(connectionView);

  const collectedLessons = (
    db
      .prepare(
        "SELECT * FROM connections WHERE seeker_id = ? AND status = 'completed' ORDER BY completed_at DESC"
      )
      .all(founderId) as ConnectionRow[]
  ).map(lessonFromConnection);

  const taughtCount = (
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM connections WHERE matched_id = ? AND status = 'completed'"
      )
      .get(founderId) as { n: number }
  ).n;

  return {
    founder,
    assignments,
    unlockedAreaIds,
    pendingRequests,
    awaitingReflection,
    collectedLessons,
    bookmarkedConnectionIds: listBookmarkedConnectionIds(founderId),
    taughtCount,
  };
}

export type MeState = NonNullable<ReturnType<typeof getMe>>;

// ---------- stats / dashboard ----------

export function getStats() {
  const db = getDb();
  const count = (sql: string) => (db.prepare(sql).get() as { n: number }).n;

  const founders = count("SELECT COUNT(*) AS n FROM founders");
  const connectionsMade = count(
    "SELECT COUNT(*) AS n FROM connections WHERE status IN ('confirmed', 'completed')"
  );
  const challengesCompleted = count(
    "SELECT COUNT(*) AS n FROM connections WHERE status = 'completed'"
  );
  const lessonsShared = challengesCompleted;

  const completedByChallenge = db
    .prepare(
      `SELECT challenge_id, COUNT(*) AS n FROM connections
       WHERE status = 'completed' GROUP BY challenge_id`
    )
    .all() as { challenge_id: string; n: number }[];

  const areaActivity = ISLAND_AREAS.map((area) => ({
    areaId: area.id,
    completed: completedByChallenge
      .filter((c) => challengeById(c.challenge_id)?.islandId === area.id)
      .reduce((sum, c) => sum + c.n, 0),
  }));

  const facingCounts = db
    .prepare(
      `SELECT challenge_id, COUNT(*) AS n FROM founder_challenges
       WHERE kind = 'facing' GROUP BY challenge_id ORDER BY n DESC LIMIT 5`
    )
    .all() as { challenge_id: string; n: number }[];

  const recentLessons = (
    db
      .prepare(
        "SELECT * FROM connections WHERE status = 'completed' ORDER BY completed_at DESC LIMIT 8"
      )
      .all() as ConnectionRow[]
  ).map(lessonFromConnection);

  return {
    founders,
    connectionsMade,
    challengesCompleted,
    lessonsShared,
    areaActivity,
    commonChallenges: facingCounts.map((f) => ({ challengeId: f.challenge_id, count: f.n })),
    recentLessons,
  };
}

export type StatsState = ReturnType<typeof getStats>;

// ---------- admin ----------

export function resetAll() {
  const db = getDb();
  db.exec(
    "DELETE FROM bookmarks; DELETE FROM connections; DELETE FROM assignments; DELETE FROM founder_challenges; DELETE FROM founders;"
  );
}
