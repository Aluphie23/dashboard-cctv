import { auth } from "../lib/auth";

// Creates the admin account, or resets its password if it already exists.
async function seedUser() {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password || password.length < 12) {
        console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (min. 12 characters) in .env first.");
        process.exit(1);
    }

    const ctx = await auth.$context;
    const hash = await ctx.password.hash(password);
    const existing = await ctx.internalAdapter.findUserByEmail(email.toLowerCase());

    if (existing) {
        await ctx.internalAdapter.updatePassword(existing.user.id, hash);
        await ctx.internalAdapter.deleteUserSessions(existing.user.id);
        console.log(`Password for ${email} updated, old sessions logged out.`);
        return;
    }

    const user = await ctx.internalAdapter.createUser({
        email: email.toLowerCase(),
        name: process.env.ADMIN_NAME || "Petugas",
        emailVerified: true,
    });
    await ctx.internalAdapter.linkAccount({
        userId: user.id,
        providerId: "credential",
        accountId: user.id,
        password: hash,
    });
    console.log(`Admin ${email} created.`);
}

seedUser();
