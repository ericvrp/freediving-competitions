/**
 * Authentication configuration using NextAuth.js
 * This file sets up authentication with email provider and PostgreSQL adapter
 */
import { AuthOptions } from "next-auth";
import EmailProvider from "next-auth/providers/email";

import PostgresAdapter from "@auth/pg-adapter";
import { Pool } from "pg";

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DATABASE,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const authOptions: AuthOptions = {
  adapter: PostgresAdapter(pool),

  providers: [
    EmailProvider({
      server: {
        host: process.env.EMAIL_SMTP_SERVER,
        port: Number(process.env.EMAIL_SMTP_PORT),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],
  // callbacks: {
  //   async session({ session, user }) {
  //     if (session.user) {
  //       session.user.id = user.id;
  //     }
  //     return session;
  //   },
  // },
};
