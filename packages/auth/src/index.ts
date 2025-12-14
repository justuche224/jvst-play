import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@jvst-play/db";
import * as schema from "@jvst-play/db/schema/auth";

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: "pg",
		schema: schema,
	}),
	trustedOrigins: [process.env.CORS_ORIGIN || ""],
	emailAndPassword: {
		enabled: true,
	},
	socialProviders: {
		google: {
		  prompt: "select_account",
		  clientId: process.env.GOOGLE_CLIENT_ID as string,
		  clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
		},
	  },
	advanced: {
		defaultCookieAttributes: {
			sameSite: "none",
			secure: true,
			httpOnly: true,
		},
	},
});
