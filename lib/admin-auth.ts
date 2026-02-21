import { createHash, timingSafeEqual } from "crypto";

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getAdminPassword } from "@/lib/env";

export const ADMIN_COOKIE_NAME = "relay_admin_session";

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function safeCompare(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function isAdminPasswordValid(inputPassword: string): boolean {
  const expected = getAdminPassword();
  return safeCompare(inputPassword, expected);
}

export function createAdminSessionToken(): string {
  return sha256(getAdminPassword());
}

export function isValidAdminSession(token?: string): boolean {
  if (!token) {
    return false;
  }

  return safeCompare(token, createAdminSessionToken());
}

export function hasAdminSession(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return isValidAdminSession(token);
}

export function setAdminSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: createAdminSessionToken(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0)
  });
}
