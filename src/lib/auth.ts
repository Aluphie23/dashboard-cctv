import { betterAuth } from "better-auth";
import { sqlite } from "@/db";

export const auth = betterAuth({
    database: sqlite,
    // Public sign-up is off: admin accounts are created with `npm run seed:user`.
    emailAndPassword: {
        enabled: true,
        disableSignUp: true,
    },
});
