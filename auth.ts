// auth.ts
import "server-only"
export const runtime = "nodejs"
import NextAuth from "next-auth"
import { authConfig } from "./auth.config"
import Credentials from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { z } from "zod"
// ------------------------
// Login validation
// ------------------------
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        console.log("Authorize called with:", credentials?.email);
        try {
          const parsed = LoginSchema.safeParse(credentials)
          if (!parsed.success) {
            console.log("Zod validation failed", parsed.error);
            return null
          }

          const { email, password } = parsed.data

          console.log("Fetching user...");
          const { getUserByEmail } = await import("@/data/user")
          const user = await getUserByEmail(email)

          if (!user || !user.password) {
            console.log("User not found or no password");
            return null
          }

          console.log("User found. Verifying password...");
          const isPasswordValid = await bcrypt.compare(password, user.password)
          if (!isPasswordValid) {
            console.log("Invalid password");
            return null
          }

          console.log("Authorization successful for user:", user.email);

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            builderId: user.builderId,
          }
        } catch (error) {
          console.error("Critical error in authorize callback:", error);
          throw error;
        }
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.builderId = (user as any).builderId
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!
          ; (session.user as any).role = token.role
          ; (session.user as any).builderId = token.builderId
      }
      return session
    },
  },
})
