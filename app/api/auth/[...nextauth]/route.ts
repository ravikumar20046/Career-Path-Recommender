// import NextAuth, { AuthOptions, User } from "next-auth";
// import { NextApiHandler } from "next";
// import CredentialsProvider from "next-auth/providers/credentials";
// import { PrismaClient } from "@prisma/client";
// import { PrismaAdapter } from "@next-auth/prisma-adapter";
// import bcrypt from "bcrypt";

// const prisma = new PrismaClient();

// const authHandler: NextApiHandler = (req, res) =>
//   NextAuth(req, res, {
//     providers: [
//       CredentialsProvider({
//         name: "Credentials",
//         credentials: {
//           email: { label: "Email", type: "text" },
//           password: { label: "Password", type: "password" },
//         },
//         async authorize(credentials): Promise<User | null> {
//           const user = await prisma.user.findUnique({
//             where: { email: credentials?.email },
//           });
//           if (
//             user &&
//             (await bcrypt.compare(
//               credentials?.password ?? "",
//               user.password ?? ""
//             ))
//           ) {
//             return {
//               ...user,
//               id: user.id.toString(), // Convert id to string
//             };
//           }
//           return null;
//         },
//       }),
//     ],
//     adapter: PrismaAdapter(prisma),
//     session: {
//       strategy: "jwt",
//     },
//     callbacks: {
//       // async signIn({ user, account, profile, email, credentials }) {
//       //   return true;
//       // },
//       async redirect({ url, baseUrl }: { url: string; baseUrl: string }) {
//         // Ensuring correct handling of the callback URL
//         return url.startsWith(baseUrl) ? url : baseUrl;
//       },
//     },
//     pages: {
//       signIn: "/signin",
//     },
//   });

// export { authHandler as GET, authHandler as POST };

// export const authOptions: AuthOptions = {
//   providers: [
//     CredentialsProvider({
//       name: "Credentials",
//       credentials: {
//         email: { label: "Email", type: "text" },
//         password: { label: "Password", type: "password" },
//       },
//       async authorize(credentials): Promise<User | null> {
//         const user = await prisma.user.findUnique({
//           where: { email: credentials?.email },
//         });
//         if (
//           user &&
//           (await bcrypt.compare(
//             credentials?.password ?? "",
//             user.password ?? ""
//           ))
//         ) {
//           return {
//             ...user,
//             id: user.id.toString(), // Convert id to string
//           };
//         }
//         return null;
//       },
//     }),
//   ],
//   adapter: PrismaAdapter(prisma),
//   session: {
//     strategy: "jwt",
//   },
//   callbacks: {
//     // async signIn({ user, account, profile, email, credentials }) {
//     //   return true;
//     // },
//     async redirect({ url, baseUrl }) {
//       // Ensuring correct handling of the callback URL
//       return url.startsWith(baseUrl) ? url : baseUrl;
//     },
//   },
//   pages: {
//     signIn: "/signin",
//   },
// };

import NextAuth, { AuthOptions, User } from "next-auth";
import { NextApiHandler } from "next";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const authHandler: NextApiHandler = (req, res) =>
  NextAuth(req, res, {
    providers: [
      CredentialsProvider({
        name: "Credentials",
        credentials: {
          email: { label: "Email", type: "text" },
          password: { label: "Password", type: "password" },
        },
        async authorize(credentials): Promise<User | null> {
          const user = await prisma.user.findUnique({
            where: { email: credentials?.email },
          });
          if (
            user &&
            (await bcrypt.compare(
              credentials?.password ?? "",
              user.password ?? ""
            ))
          ) {
            return {
              ...user,
              id: user.id.toString(), // Ensure id is a string
            };
          }
          return null;
        },
      }),
    ],
    adapter: PrismaAdapter(prisma),
    session: {
      strategy: "jwt",
    },
    callbacks: {
      // Pass role (and other properties if needed) to the JWT token.
      async jwt({ token, user }) {
        if (user) {
          token.role = user.role; // Attach role to token
        }
        return token;
      },
      // Include the user's id and role in the session object.
      async session({ session, token }) {
        if (token && session.user) {
          session.user.id = token.sub as string; // Ensure id is a string
          session.user.role = token.role as string;
        }
        return session;
      },
      async redirect({ url, baseUrl }) {
        return url.startsWith(baseUrl) ? url : baseUrl;
      },
    },
    pages: {
      signIn: "/signin",
    },
  });

export { authHandler as GET, authHandler as POST };

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials): Promise<User | null> {
        const user = await prisma.user.findUnique({
          where: { email: credentials?.email },
        });
        if (
          user &&
          (await bcrypt.compare(
            credentials?.password ?? "",
            user.password ?? ""
          ))
        ) {
          return { ...user, id: user.id.toString() };
        }
        return null;
      },
    }),
  ],
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub as string; // Ensure id is a string
        session.user.role = token.role as string;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      return url.startsWith(baseUrl) ? url : baseUrl;
    },
  },
  pages: {
    signIn: "/signin",
  },
};
