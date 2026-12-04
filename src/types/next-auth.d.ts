import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      unidade: string | null;
      somenteLeitura: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    role?: string;
    unidade?: string | null;
    somenteLeitura?: boolean;
  }
}
