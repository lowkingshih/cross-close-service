import { NextAuthConfig } from "next-auth";
import Line from "next-auth/providers/line";
import { prisma } from "@/lib/db";

export const authConfig: NextAuthConfig = {
  providers: [
    Line({
      clientId: process.env.LINE_LOGIN_CHANNEL_ID!,
      clientSecret: process.env.LINE_LOGIN_CHANNEL_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "line" && user.id) {
        const admin = await prisma.admin.findUnique({
          where: { lineUserId: user.id },
        });
        if (!admin) {
          return "/login?error=unauthorized";
        }
      }
      return true;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
};
