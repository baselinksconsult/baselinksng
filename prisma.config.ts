import "dotenv/config";
import { defineConfig } from "prisma/config";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const demo = process.env.DEMO_MODE !== "false";
if (demo && (process.env.APP_ENV === "production" || process.env.VERCEL)) throw Error("Demo database disabled");
if (demo) {
  mkdirSync(".local",{recursive:true});
  if(!existsSync(".local/demo.db"))writeFileSync(".local/demo.db","",{flag:"wx"});
  mkdirSync("prisma/demo", {recursive:true});
  const source = readFileSync("prisma/schema.prisma","utf8")
    .replace(/datasource db\s*\{[^}]+\}/, 'datasource db {\n provider = "sqlite"\n url = "file:../../.local/demo.db"\n}');
  writeFileSync("prisma/demo/schema.prisma",source)
}
export default defineConfig({
  schema: demo ? "prisma/demo/schema.prisma" : "prisma/schema.prisma",
  migrations:{ path: demo ? "prisma/demo/migrations" : "prisma/migrations", seed:"tsx prisma/seed.ts" }
});
