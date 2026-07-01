import { auth } from "../lib/auth";

async function seedUser() {
    console.log("Creating admin user...");
    try {
        const response = await auth.api.signUpEmail({
            body: {
                email: "admin@kominfo.go.id",
                password: "password123",
                name: "Petugas Kominfo",
            },
            asResponse: true
        });
        console.log("Admin user created.");
    } catch (e) {
        console.error("Failed to create admin:", e);
    }
}

seedUser();
