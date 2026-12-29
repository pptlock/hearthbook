import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export function isAllowedOwnerEmail(email?: string | null): boolean {
  const raw = process.env.ALLOWED_EMAIL?.trim().replace(/^["']|["']$/g, "");
  if (!raw || !email) return false;
  const allowedList = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowedList.includes(email.trim().toLowerCase());
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider !== "google") return false;
      if (profile?.email_verified === false) return false;
      const email = profile?.email ?? user?.email;
      return isAllowedOwnerEmail(email);
    },
    async jwt({ token, user }) {
      if (user?.email) {
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.email) {
        session.user.email = String(token.email);
      }
      return session;
    },
  },
});
