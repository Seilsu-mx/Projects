import "server-only";
import bcrypt from "bcryptjs";

const COST = 12;
// Pre-computed hash used when a user is not found, so timing is similar.
const DUMMY = "$2b$12$PXOgDY.IA//6Tp/CaR2OA.OulMyCPsWgSmMzJjkv4CZgPsEDZbq0O";

export function hashPassword(plain: string) {
  return bcrypt.hash(plain, COST);
}

export async function verifyPassword(plain: string, hash: string | null) {
  const ok = await bcrypt.compare(plain, hash ?? DUMMY);
  return !!hash && ok;
}
