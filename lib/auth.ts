import bcrypt from "bcrypt";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import User from "@/models/users";
import { connectToDB } from "@/utils/database";

const DEFAULT_AVATAR = "https://img.freepik.com/free-icon/user_318-159711.jpg";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        signUp: { label: "Sign Up", type: "checkbox" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        const { email, password, signUp } = credentials;
        try {
          await connectToDB();
          const existing = await User.findOne({ email });

          if (signUp) {
            if (existing) return null;
            const user = await User.create({
              email,
              password: await bcrypt.hash(password, 10),
              image: DEFAULT_AVATAR,
            });
            return { id: user.id, email: user.email, image: user.image };
          }

          if (!existing?.password) return null;
          const matches = await bcrypt.compare(password, existing.password);
          return matches ? { id: existing.id, email: existing.email, image: existing.image } : null;
        } catch (error) {
          console.error("Credentials sign-in failed", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async session({ session }) {
      await connectToDB();
      const user = await User.findOne({ email: session.user.email });
      if (user) session.user.id = user.id;
      return session;
    },
    async signIn({ profile }) {
      if (!profile) return true;
      try {
        await connectToDB();
        if (!(await User.findOne({ email: profile.email }))) {
          const { picture } = profile as { picture?: string };
          await User.create({ email: profile.email, image: picture ?? DEFAULT_AVATAR });
        }
        return true;
      } catch (error) {
        console.error("Google sign-in failed", error);
        return false;
      }
    },
  },
};
