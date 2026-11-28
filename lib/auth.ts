import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
function getSecret() {
  const value = process.env.SESSION_SECRET;
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET não foi configurada nas variáveis de ambiente.");
  }
  return new TextEncoder().encode(value || "development-secret-change-this-before-deploying");
}
export type SessionUser = { id: string; name: string; email: string; role: string };
export async function createSession(user: SessionUser) {
  const token = await new SignJWT(user).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(getSecret());
  cookies().set("casaforma_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60*60*24*7 });
}
export async function getSession(): Promise<SessionUser | null> {
  const token = cookies().get("casaforma_session")?.value;
  if (!token) return null;
  try { const { payload } = await jwtVerify(token, getSecret()); return payload as unknown as SessionUser; } catch { return null; }
}
export function isAdmin(user: SessionUser | null) { return user?.role === "ADMIN"; }
