// Fake camp data for testing on localhost, and its cleanup.
//
//   npm run verify:seed    adds fake groups, challenges, verses, an activity and 2 photos
//   npm run verify:check   compares /api/standings on localhost:3000 with the expected scores
//   npm run verify:clean   deletes every fake row and photo, and puts the weights back
//
// Everything fake has an id or name starting with "zz-test" / "ZZ Test", and clean
// deletes only those. Name anything you add by hand in the browser the same way.
// seed refuses to run while real camp data exists: the admin JSON imports replace
// whole lists, so testing them would wipe real groups, challenges or verse points.
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const ID = "zz-test-";
const NAME = "ZZ Test";
const STATE = new URL("../node_modules/.cache/hsc-verify.json", import.meta.url);
const BASE = process.env.VERIFY_URL ?? "http://localhost:3000";

const env = (name) => {
  if (!process.env[name]) throw new Error(`${name} is not set in .env.local`);
  return process.env[name];
};
const sql = neon(env("DATABASE_URL"));

let s3;
const r2 = () =>
  (s3 ??= new S3Client({
    region: "auto",
    endpoint: `https://${env("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: env("R2_ACCESS_KEY_ID"), secretAccessKey: env("R2_SECRET_ACCESS_KEY") },
  }));

// A 1×1 PNG
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const GROUPS = [
  { id: `${ID}eagles`, name: `${NAME} Eagles`, leader: "ZZ Sam", members: ["ZZ Ana", "ZZ Ben"] },
  { id: `${ID}hawks`, name: `${NAME} Hawks`, leader: "ZZ Jo", members: ["ZZ Dana"] },
];
const CHALLENGES = [
  { id: `${ID}pyramid`, title: `${NAME} Pyramid`, points: 10 },
  { id: `${ID}sunrise`, title: `${NAME} Sunrise`, points: 15 },
];
const VERSE_POINTS = [{ reference: `${NAME} 1:1`, points: 5 }]; // unlisted verses earn 1
const VERSES = [
  ["ZZ Ana", `${NAME} 1:1`],
  ["ZZ Ben", `${NAME} 2:2`],
  ["ZZ Dana", `${NAME} 1:1`],
];
const ACTIVITY = { name: `${NAME} Tug of war`, points: { [`${ID}eagles`]: 10, [`${ID}hawks`]: 4 } };
// Eagles: verses 5+1, activity 10, pyramid photo 10. Hawks: verses 5, activity 4, no photo.
const EXPECTED = {
  [`${ID}eagles`]: { verses: 6, activities: 10, challenges: 10 },
  [`${ID}hawks`]: { verses: 5, activities: 4, challenges: 0 },
};

async function count(table, where) {
  const [r] = await sql.query(`SELECT count(*)::int AS n FROM ${table} WHERE ${where}`);
  return r.n;
}

const REAL = {
  small_groups: `id NOT LIKE '${ID}%'`,
  challenges: `id NOT LIKE '${ID}%'`,
  verse_points: `reference NOT ILIKE '${NAME}%'`,
  activities: `name NOT ILIKE '${NAME}%'`,
};

async function seed() {
  for (const [table, where] of Object.entries(REAL)) {
    const n = await count(table, where);
    if (n > 0) {
      throw new Error(`${table} has ${n} real rows. Testing the admin imports would replace them, so no fake data was added.`);
    }
  }
  if ((await count("small_groups", `id LIKE '${ID}%'`)) > 0) throw new Error("Fake data is already there. Run verify:clean first.");

  // Remember the weights so clean can put them back
  const [weights] = await sql`SELECT verses, activities, challenges FROM score_weights WHERE id = 1`;
  await mkdir(new URL(".", STATE), { recursive: true });
  await writeFile(STATE, JSON.stringify({ weights: weights ?? null }));

  const memberIds = {};
  const queries = [];
  GROUPS.forEach((g, gi) => {
    queries.push(sql`INSERT INTO small_groups (id, name, leader, position) VALUES (${g.id}, ${g.name}, ${g.leader}, ${gi})`);
    g.members.forEach((m, mi) => {
      memberIds[m] = randomUUID();
      queries.push(
        sql`INSERT INTO group_members (id, group_id, name, position) VALUES (${memberIds[m]}, ${g.id}, ${m}, ${mi})`,
      );
    });
  });
  CHALLENGES.forEach((c, i) =>
    queries.push(sql`INSERT INTO challenges (id, title, points, position) VALUES (${c.id}, ${c.title}, ${c.points}, ${i})`),
  );
  VERSE_POINTS.forEach((v, i) =>
    queries.push(sql`INSERT INTO verse_points (reference, points, position) VALUES (${v.reference}, ${v.points}, ${i})`),
  );
  for (const [member, reference] of VERSES) {
    queries.push(sql`INSERT INTO verse_memorizations (member_id, reference) VALUES (${memberIds[member]}, ${reference})`);
  }
  const activityId = randomUUID();
  queries.push(sql`INSERT INTO activities (id, name) VALUES (${activityId}, ${ACTIVITY.name})`);
  for (const [groupId, points] of Object.entries(ACTIVITY.points)) {
    queries.push(sql`INSERT INTO activity_scores (activity_id, group_id, points) VALUES (${activityId}, ${groupId}, ${points})`);
  }
  await sql.transaction(queries);

  // One challenge photo, and one plain photo to try tagging on /admin/photos
  await addPhoto(`challenges/${ID}pyramid/${ID}eagles`, { challengeId: `${ID}pyramid`, groupId: `${ID}eagles` });
  await addPhoto(`${ID}photos`, null);

  console.log(`Added fake data: 2 groups, 3 members, 2 challenges, 3 verses, 1 activity, 2 photos.
Expected scores, before any changes: run npm run verify:check with the dev server on.
Name anything you add in the browser "${NAME} …" so verify:clean removes it.`);
}

async function addPhoto(folder, tag) {
  const id = randomUUID();
  const key = `photos/${folder}/${id}.png`;
  await r2().send(new PutObjectCommand({ Bucket: env("R2_BUCKET"), Key: key, Body: PNG, ContentType: "image/png" }));
  await sql`
    INSERT INTO photos (id, folder, storage_key, original_name, content_type, size_bytes, status, uploaded_by,
                        uploader_name, challenge_id, group_id)
    VALUES (${id}, ${folder}, ${key}, 'zz-test.png', 'image/png', ${PNG.length}, 'ready', 'admin', ${NAME},
            ${tag?.challengeId ?? null}, ${tag?.groupId ?? null})
  `;
}

async function check() {
  const res = await fetch(`${BASE}/api/standings`, { cache: "no-store" });
  if (!res.ok) throw new Error(`${BASE}/api/standings answered ${res.status}. Is the dev server running?`);
  const { standings, weights } = await res.json();
  const sum = weights.verses + weights.activities + weights.challenges;
  let failed = 0;
  for (const [groupId, points] of Object.entries(EXPECTED)) {
    const row = standings.find((s) => s.id === groupId);
    const total =
      Math.round(
        ((points.verses * weights.verses + points.activities * weights.activities + points.challenges * weights.challenges) /
          sum) *
          10,
      ) / 10;
    const ok = row && row.total === total && ["verses", "activities", "challenges"].every((c) => row.points[c] === points[c]);
    if (!ok) failed++;
    console.log(
      `${ok ? "PASS" : "FAIL"} ${groupId}: expected ${JSON.stringify(points)} → ${total}, got ${
        row ? `${JSON.stringify(row.points)} → ${row.total}` : "no row"
      }`,
    );
  }
  console.log(`Weights ${weights.verses}/${weights.activities}/${weights.challenges}. Scores only match the seed until you change data in the browser.`);
  if (failed) process.exitCode = 1;
}

async function clean() {
  const photos = await sql`
    SELECT id, storage_key FROM photos
    WHERE folder LIKE ${`${ID}%`} OR folder LIKE ${`challenges/${ID}%`}
       OR challenge_id LIKE ${`${ID}%`} OR group_id LIKE ${`${ID}%`}
  `;
  for (const p of photos) {
    await r2().send(new DeleteObjectCommand({ Bucket: env("R2_BUCKET"), Key: p.storage_key }));
    await sql`DELETE FROM photos WHERE id = ${p.id}`;
  }

  await sql.transaction([
    // Activities named as fake, or scored only for fake groups
    sql`DELETE FROM activities WHERE name ILIKE ${`${NAME}%`}
          OR id IN (SELECT activity_id FROM activity_scores GROUP BY activity_id
                    HAVING bool_and(group_id LIKE ${`${ID}%`}))`,
    sql`DELETE FROM small_groups WHERE id LIKE ${`${ID}%`}`, // members, verses and scores cascade
    sql`DELETE FROM challenges WHERE id LIKE ${`${ID}%`}`,
    sql`DELETE FROM verse_points WHERE reference ILIKE ${`${NAME}%`}`,
  ]);

  let state = null;
  try {
    state = JSON.parse(await readFile(STATE, "utf8"));
  } catch {
    console.log("No saved weights (seed wasn't run here), so the weights were left as they are.");
  }
  if (state) {
    const w = state.weights;
    if (w) {
      await sql`
        INSERT INTO score_weights (id, verses, activities, challenges) VALUES (1, ${w.verses}, ${w.activities}, ${w.challenges})
        ON CONFLICT (id) DO UPDATE SET verses = EXCLUDED.verses, activities = EXCLUDED.activities, challenges = EXCLUDED.challenges
      `;
    } else {
      await sql`DELETE FROM score_weights`;
    }
    await rm(STATE);
  }

  const left =
    (await count("small_groups", `id LIKE '${ID}%'`)) +
    (await count("challenges", `id LIKE '${ID}%'`)) +
    (await count("verse_points", `reference ILIKE '${NAME}%'`)) +
    (await count("activities", `name ILIKE '${NAME}%'`)) +
    (await count("photos", `folder LIKE '${ID}%' OR folder LIKE 'challenges/${ID}%'`));
  console.log(`Removed ${photos.length} fake photos and all fake camp rows${state ? ", and put the weights back" : ""}.`);
  if (left > 0) {
    console.log(`FAIL: ${left} fake rows are still there.`);
    process.exitCode = 1;
  }
}

const commands = { seed, check, clean };
const command = commands[process.argv[2]];
if (!command) {
  console.error("Usage: node scripts/verify-data.mjs seed|check|clean");
  process.exit(1);
}
try {
  await command();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
