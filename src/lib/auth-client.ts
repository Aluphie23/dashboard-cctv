import { createAuthClient } from "better-auth/react"

// No baseURL: the client talks to the same origin the page was served from.
export const authClient = createAuthClient()
