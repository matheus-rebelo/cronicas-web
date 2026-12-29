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
  throw new Error("Test-project identity guard failed; no Auth operation was started.");
}
if (!env.SUPABASE_TEST_SERVICE_ROLE_KEY) throw new Error("Dedicated test service-role key is required.");

const accountSpecs = [
  { email: env.SUPABASE_TEST_MASTER_EMAIL, password: env.SUPABASE_TEST_MASTER_PASSWORD, role: "mestre" },
  { email: env.SUPABASE_TEST_PLAYER_EMAIL, password: env.SUPABASE_TEST_PLAYER_PASSWORD, role: "jogador" },
  { email: env.SUPABASE_TEST_SECOND_PLAYER_EMAIL, password: env.SUPABASE_TEST_SECOND_PLAYER_PASSWORD, role: "jogador" },
];
if (accountSpecs.some((account) => !account.email || !account.password)) throw new Error("All three fictitious test accounts are required.");
if (new Set(accountSpecs.map((account) => account.email.toLowerCase())).size !== accountSpecs.length) throw new Error("Test account emails must be distinct.");

const admin = createClient(env.SUPABASE_TEST_URL, env.SUPABASE_TEST_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
});

function getTestDbConnection() {
  const match = /^(?:postgres|postgresql):\/\/(?<user>[^:/?#]+)(?::(?<password>.*))?@(?<host>[^:/?#]+)(?::(?<port>[0-9]+))?\/(?<database>[^?]+)(?:\?(?<query>.*))?$/.exec(env.SUPABASE_TEST_DB_URL ?? "");
  if (!match) throw new Error("Test database connection URL is invalid; no connection was started.");
  const user = decodeURIComponent(match.groups.user);
  const dbHost = match.groups.host;
  const dbHostRef = /^db\.([a-z0-9-]+)\.supabase\.(?:co|com|net)$/.exec(dbHost)?.[1] ?? "";
  const dbUserRef = /^postgres\.([a-z0-9-]+)$/.exec(user)?.[1] ?? "";
  if (dbHostRef !== projectRef && dbUserRef !== projectRef) throw new Error("Test database URL does not match the confirmed test ref.");
  if (dbHost.includes("ksmszqvdycicrrgkadkd") || dbUserRef === "ksmszqvdycicrrgkadkd") throw new Error("Refusing a production database connection.");
  return {
    user,
    host: dbHost,
    port: match.groups.port ?? "5432",
    database: decodeURIComponent(match.groups.database),
    password: decodeURIComponent(match.groups.password ?? ""),
  };
}

const database = getTestDbConnection();
function setTestProfileRole(userId, role) {
  if (!/^[0-9a-f-]{36}$/i.test(userId) || !["mestre", "jogador"].includes(role)) throw new Error("Test profile input failed validation.");
  const sql = `update public.profiles set role = '${role}' where id = '${userId}' returning role;`;
  const result = spawnSync("C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe", [
    "-q", "-X", "-w", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-c", sql,
  ], {
    encoding: "utf8",
    windowsHide: true,
    env: {
      ...process.env,
      PGHOST: database.host,
      PGPORT: database.port,
      PGUSER: database.user,
      PGPASSWORD: database.password,
      PGDATABASE: database.database,
      PGSSLMODE: "require",
    },
  });
  if (result.error || result.status !== 0 || result.stdout.trim() !== role) {
    throw new Error("Could not set the intended role for a test account through the verified test database.");
  }
}

async function findUserByEmail(email) {
  const result = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (result.error) throw new Error(`Unable to inspect Auth users in the dedicated test project (status ${result.error.status ?? "unknown"}, code ${result.error.code ?? "unknown"}).`);
  return result.data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase()) ?? null;
}

for (const account of accountSpecs) {
  let user = await findUserByEmail(account.email);
  if (user) {
    const updated = await admin.auth.admin.updateUserById(user.id, { password: account.password, email_confirm: true });
    if (updated.error || !updated.data.user) throw new Error(`Unable to prepare a configured fictitious Auth account (status ${updated.error?.status ?? "unknown"}, code ${updated.error?.code ?? "unknown"}).`);
    user = updated.data.user;
  } else {
    const created = await admin.auth.admin.createUser({ email: account.email, password: account.password, email_confirm: true });
    if (created.error || !created.data.user) throw new Error(`Unable to create a configured fictitious Auth account (status ${created.error?.status ?? "unknown"}, code ${created.error?.code ?? "unknown"}).`);
    user = created.data.user;
  }

  setTestProfileRole(user.id, account.role);
}

console.log("Prepared three confirmed fictitious Auth accounts (one master, two players); no email was sent.");
