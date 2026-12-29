import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

const envText = await readFile(new URL("../.env.test.local", import.meta.url), "utf8");
const env = {};
for (const rawLine of envText.split(/\r?\n/)) {
  const line = rawLine.trim();
  if (!line || line.startsWith("#")) continue;
  const match = /^([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
  if (!match) throw new Error("Invalid .env.test.local format; values were not displayed.");
  const value = match[2];
  env[match[1]] = value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
    ? value.slice(1, -1)
    : value;
}

const projectRef = env.SUPABASE_TEST_PROJECT_REF;
const testUrl = new URL(env.SUPABASE_TEST_URL ?? "");
if (!projectRef || testUrl.hostname !== `${projectRef}.supabase.co` || testUrl.pathname !== "/" || testUrl.search || testUrl.hash || projectRef === "ksmszqvdycicrrgkadkd" || env.SUPABASE_PRODUCTION_PROJECT_REF !== "ksmszqvdycicrrgkadkd") {
  throw new Error("Test-project identity guard failed; no cleanup was started.");
}
if (!env.SUPABASE_TEST_SERVICE_ROLE_KEY) throw new Error("Dedicated test service-role key is required.");
const dbMatch = /^(?:postgres|postgresql):\/\/(?<user>[^:/?#]+)(?::(?<password>.*))?@(?<host>[^:/?#]+)(?::(?<port>[0-9]+))?\/(?<database>[^?]+)(?:\?(?<query>.*))?$/.exec(env.SUPABASE_TEST_DB_URL ?? "");
if (!dbMatch) throw new Error("Test database connection URL is invalid; no cleanup started.");
const dbUser = decodeURIComponent(dbMatch.groups.user);
const dbHost = dbMatch.groups.host;
const dbHostRef = /^db\.([a-z0-9-]+)\.supabase\.(?:co|com|net)$/.exec(dbHost)?.[1] ?? "";
const dbUserRef = /^postgres\.([a-z0-9-]+)$/.exec(dbUser)?.[1] ?? "";
if (dbHostRef !== projectRef && dbUserRef !== projectRef) throw new Error("Test database URL does not match the confirmed test ref.");
if (dbHost.includes("ksmszqvdycicrrgkadkd") || dbUserRef === "ksmszqvdycicrrgkadkd") throw new Error("Refusing a production database connection.");

function queryTestDatabase(sql) {
  const result = spawnSync("C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe", [
    "-q", "-X", "-w", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-c", sql,
  ], {
    encoding: "utf8",
    windowsHide: true,
    env: {
      ...process.env,
      PGHOST: dbHost,
      PGPORT: dbMatch.groups.port ?? "5432",
      PGUSER: dbUser,
      PGPASSWORD: decodeURIComponent(dbMatch.groups.password ?? ""),
      PGDATABASE: decodeURIComponent(dbMatch.groups.database),
      PGSSLMODE: "require",
    },
  });
  if (result.error || result.status !== 0) throw new Error("Isolated test-database cleanup query failed; credentials were not printed.");
  return result.stdout.trim().split(/\r?\n/).filter(Boolean);
}

const emails = [env.SUPABASE_TEST_MASTER_EMAIL, env.SUPABASE_TEST_PLAYER_EMAIL, env.SUPABASE_TEST_SECOND_PLAYER_EMAIL]
  .filter(Boolean)
  .map((email) => email.toLowerCase());
const admin = createClient(env.SUPABASE_TEST_URL, env.SUPABASE_TEST_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
});

const usersResult = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
if (usersResult.error) throw new Error("Unable to inspect Auth users in the dedicated test project.");
const testUsers = usersResult.data.users.filter((user) => user.email && emails.includes(user.email.toLowerCase()));
const nonFixtureCount = queryTestDatabase("select count(*)::text from public.characters where name not like 'integration-%';");
if (nonFixtureCount.length !== 1 || nonFixtureCount[0] !== "0") throw new Error("Cleanup stopped because non-integration characters exist in the test project.");
const fixtureIds = queryTestDatabase("select id::text from public.characters where name like 'integration-%' order by id;");

async function listAllStorageObjects(prefix = "") {
  const paths = [];
  for (let offset = 0; ; offset += 100) {
    const result = await admin.storage.from("character-portraits").list(prefix, { limit: 100, offset });
    if (result.error) throw new Error("Unable to inspect isolated test Storage objects for cleanup.");
    for (const item of result.data ?? []) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id == null) paths.push(...await listAllStorageObjects(path));
      else paths.push(path);
    }
    if ((result.data ?? []).length < 100) break;
  }
  return paths;
}

const objectPaths = await listAllStorageObjects();
if (objectPaths.length > 0) {
  const removedObjects = await admin.storage.from("character-portraits").remove(objectPaths);
  if (removedObjects.error) throw new Error("Unable to remove isolated test portraits; Auth users were preserved.");
}
if (fixtureIds.length > 0) {
  queryTestDatabase("delete from public.characters where name like 'integration-%';");
}

for (const user of testUsers) {
  const removed = await admin.auth.admin.deleteUser(user.id);
  if (removed.error) throw new Error("Unable to remove a configured fictitious Auth account.");
}

console.log(`Removed ${fixtureIds.length} integration characters, ${objectPaths.length} private test objects, and ${testUsers.length} configured fictitious Auth accounts from the isolated test project.`);
