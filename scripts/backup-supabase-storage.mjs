import { mkdir, writeFile } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_BACKUP_URL;
const key = process.env.SUPABASE_BACKUP_SERVICE_ROLE_KEY;
const ref = process.env.SUPABASE_BACKUP_PROJECT_REF;
const destination = process.env.SUPABASE_BACKUP_STORAGE_DIR;
if (!url || !key || !ref || !destination) throw new Error("Backup process environment is incomplete; values were not displayed.");

const parsedUrl = new URL(url);
if (parsedUrl.hostname !== `${ref}.supabase.co` || parsedUrl.pathname !== "/" || parsedUrl.search || parsedUrl.hash || ref === process.env.SUPABASE_PRODUCTION_PROJECT_REF && !process.env.SUPABASE_BACKUP_ALLOW_PRODUCTION) {
  throw new Error("Storage backup target/path guard failed.");
}
const root = resolve(destination);
if (!isAbsolute(root)) throw new Error("Storage backup destination must be absolute.");
await mkdir(root, { recursive: true });
const client = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const bucket = client.storage.from("character-portraits");
let fileCount = 0;
let byteCount = 0;

async function copyPrefix(prefix = "") {
  const pageSize = 100;
  for (let offset = 0; ; offset += pageSize) {
    const listed = await bucket.list(prefix, { limit: pageSize, offset, sortBy: { column: "name", order: "asc" } });
    if (listed.error) throw new Error("Could not list objects from the selected private backup bucket.");
    for (const object of listed.data ?? []) {
      const objectPath = prefix ? `${prefix}/${object.name}` : object.name;
      const segments = objectPath.split("/");
      if (segments.some((segment) => !segment || segment === "." || segment === ".." || segment.includes("\\") || segment.includes("\0"))) {
        throw new Error("Storage returned an unsafe object path; backup stopped.");
      }
      if (object.id === null) {
        await copyPrefix(objectPath);
        continue;
      }
      const target = resolve(root, ...segments);
      const rel = relative(root, target);
      if (rel.startsWith(`..${sep}`) || rel === ".." || isAbsolute(rel)) throw new Error("Storage object path escaped the backup directory.");
      const downloaded = await bucket.download(objectPath);
      if (downloaded.error || !downloaded.data) throw new Error("Could not download a private Storage object.");
      const bytes = Buffer.from(await downloaded.data.arrayBuffer());
      await mkdir(resolve(target, ".."), { recursive: true });
      await writeFile(target, bytes, { flag: "wx" });
      fileCount += 1;
      byteCount += bytes.length;
    }
    if ((listed.data ?? []).length < pageSize) break;
  }
}

await copyPrefix();
console.log(`Copied ${fileCount} private portrait objects (${byteCount} bytes) from the isolated/confirmed backup target.`);
