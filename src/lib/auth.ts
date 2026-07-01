import { betterAuth } from "better-auth";
import Database from "better-sqlite3";
import path from "path";

const sqlite = new Database(path.join(process.cwd(), "sqlite.db"));

export const auth = betterAuth({
    database: sqlite,
    emailAndPassword: {
        enabled: true,
    },
});
