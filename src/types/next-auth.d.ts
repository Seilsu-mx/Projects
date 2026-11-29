import type { DefaultSession } from "next-auth";
import type { Role } from "@/lib/auth/rbac";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: Role; sessionVersion: number } & DefaultSession["user"];
  }
  interface User {
    role?: Role;
    sessionVersion?: number;
  }
}
