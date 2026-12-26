import "server-only";

import { createHash, createHmac, hkdfSync, timingSafeEqual } from "node:crypto";

/**
 * Signed, stateless tokens (specs/001-student-saved-scores/contracts/tokens.md).
 *
 *   token = base64url(JSON payload) + "." + base64url(HMAC-SHA256(key, base64url(JSON payload)))
 *
 * Keys are derived from AUTH_SECRET with HKDF using a distinct label per kind, so
 * one kind of token (or the Auth.js session) can never stand in for another.
 * This is the only module that touches the key.
 */

type Kind =
  | "receipt"
  | "selfmark"
  | "attempt"
  | "transcription"
  | "connector-access"
  | "connector-client";

export const RECEIPT_TTL_SECONDS = 7 * 24 * 60 * 60;
export const SELF_MARK_TTL_SECONDS = 2 * 60 * 60;
export const ATTEMPT_TTL_SECONDS = 24 * 60 * 60;
export const TRANSCRIPTION_TTL_SECONDS = 2 * 60 * 60;

export type GradedBy = "auto" | "llm" | "self";

/** Attempt fields carried so a retry can create an attempt row that was never stored. */
export interface AttemptFields {
  unitId: string;
  questionIds: string[];
  mcOptionOrder: Record<string, number[]>;
  /** Seconds since the epoch: when the attempt token was issued (becomes started_at). */
  issuedAt: number;
}

export interface AttemptTokenPayload {
  v: 1;
  uid: string;
  attemptId: string;
  unitId: string;
  questionIds: string[];
  mcOptionOrder: Record<string, number[]>;
  iat: number;
  exp: number;
}

export interface ReceiptPayload {
  v: 1;
  uid: string;
  attemptId: string;
  attempt: AttemptFields;
  questionId: string;
  answer: string;
  marks: number;
  max: number;
  gradedBy: GradedBy;
  feedback: string | null;
  hits: string[] | null;
  misses: string[] | null;
  /** `rewrite` only (spec 005): per-term outcomes from phase 1. */
  conceptOutcomes?: Array<{ conceptId: string; correct: boolean }> | null;
  iat: number;
  exp: number;
}

export interface SelfMarkPayload {
  v: 1;
  uid: string;
  attemptId: string;
  questionId: string;
  answerHash: string;
  /** `rewrite` only (spec 005): the question's target-term concept ids, so the client can only tick those. */
  termConceptIds?: string[];
  iat: number;
  exp: number;
}

export interface TranscriptionTokenPayload {
  v: 1;
  uid: string;
  attemptId: string;
  questionId: string;
  transcriptionHash: string;
  readCount: number;  // 1-3
  reservedSlot: { userId: string; sydneyDate: string } | null;
  iat: number;
  exp: number;
}

export type VerifyFailure = "invalid" | "expired" | "wrong_user" | "mismatch";
export type Verified<T> = { ok: true; payload: T } | { ok: false; reason: VerifyFailure };

const b64 = (buf: Buffer | string) => Buffer.from(buf).toString("base64url");

function key(kind: Kind): Buffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return Buffer.from(hkdfSync("sha256", secret, "", kind, 32));
}

function sign(kind: Kind, payload: object): string {
  const body = b64(JSON.stringify(payload));
  const sig = b64(createHmac("sha256", key(kind)).update(body).digest());
  return `${body}.${sig}`;
}

function open<T extends { v: number; exp: number }>(
  kind: Kind,
  token: unknown,
  nowMs: number,
): Verified<T> {
  if (typeof token !== "string") return { ok: false, reason: "invalid" };
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, reason: "invalid" };
  const [body, sig] = parts;
  const expected = createHmac("sha256", key(kind)).update(body).digest();
  let given: Buffer;
  try {
    given = Buffer.from(sig, "base64url");
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return { ok: false, reason: "invalid" };
  }
  let payload: T;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (!payload || payload.v !== 1 || typeof payload.exp !== "number") {
    return { ok: false, reason: "invalid" };
  }
  if (payload.exp * 1000 <= nowMs) return { ok: false, reason: "expired" };
  return { ok: true, payload };
}

const seconds = (nowMs: number) => Math.floor(nowMs / 1000);

export function hashAnswer(answer: string): string {
  return createHash("sha256").update(answer, "utf8").digest("hex");
}

// ---- attempt token ------------------------------------------------------

export function signAttemptToken(
  input: Omit<AttemptTokenPayload, "v" | "iat" | "exp">,
  nowMs: number = Date.now(),
): string {
  const iat = seconds(nowMs);
  const payload: AttemptTokenPayload = { v: 1, ...input, iat, exp: iat + ATTEMPT_TTL_SECONDS };
  return sign("attempt", payload);
}

export function verifyAttemptToken(
  token: unknown,
  bind: { uid: string; attemptId: string },
  nowMs: number = Date.now(),
): Verified<AttemptTokenPayload> {
  const r = open<AttemptTokenPayload>("attempt", token, nowMs);
  if (!r.ok) return r;
  if (r.payload.uid !== bind.uid) return { ok: false, reason: "wrong_user" };
  if (r.payload.attemptId !== bind.attemptId) return { ok: false, reason: "mismatch" };
  return r;
}

/** The attempt fields a receipt carries, taken from a verified attempt token. */
export function attemptFieldsOf(token: AttemptTokenPayload): AttemptFields {
  return {
    unitId: token.unitId,
    questionIds: token.questionIds,
    mcOptionOrder: token.mcOptionOrder,
    issuedAt: token.iat,
  };
}

// ---- self-mark token ----------------------------------------------------

export function signSelfMarkToken(
  input: {
    uid: string;
    attemptId: string;
    questionId: string;
    answer: string;
    termConceptIds?: string[];
  },
  nowMs: number = Date.now(),
): string {
  const iat = seconds(nowMs);
  const payload: SelfMarkPayload = {
    v: 1,
    uid: input.uid,
    attemptId: input.attemptId,
    questionId: input.questionId,
    answerHash: hashAnswer(input.answer),
    ...(input.termConceptIds ? { termConceptIds: input.termConceptIds } : {}),
    iat,
    exp: iat + SELF_MARK_TTL_SECONDS,
  };
  return sign("selfmark", payload);
}

export function verifySelfMarkToken(
  token: unknown,
  bind: { uid: string; attemptId: string; questionId: string; answer: string },
  nowMs: number = Date.now(),
): Verified<SelfMarkPayload> {
  const r = open<SelfMarkPayload>("selfmark", token, nowMs);
  if (!r.ok) return r;
  if (r.payload.uid !== bind.uid) return { ok: false, reason: "wrong_user" };
  if (
    r.payload.attemptId !== bind.attemptId ||
    r.payload.questionId !== bind.questionId ||
    r.payload.answerHash !== hashAnswer(bind.answer)
  ) {
    return { ok: false, reason: "mismatch" };
  }
  return r;
}

// ---- transcription token --------------------------------------------------

export interface TranscriptionTokenInput {
  uid: string;
  attemptId: string;
  questionId: string;
  transcriptionHash: string;
  readCount: number;
  reservedSlot: { userId: string; sydneyDate: string } | null;
}

export function signTranscriptionToken(
  input: TranscriptionTokenInput,
  nowMs: number = Date.now(),
): string {
  const iat = seconds(nowMs);
  const payload: TranscriptionTokenPayload = {
    v: 1,
    ...input,
    iat,
    exp: iat + TRANSCRIPTION_TTL_SECONDS,
  };
  return sign("transcription", payload);
}

export function verifyTranscriptionToken(
  token: unknown,
  bind: { uid: string; attemptId: string; questionId: string },
  nowMs: number = Date.now(),
): Verified<TranscriptionTokenPayload> {
  const r = open<TranscriptionTokenPayload>("transcription", token, nowMs);
  if (!r.ok) return r;
  if (r.payload.uid !== bind.uid) return { ok: false, reason: "wrong_user" };
  if (r.payload.attemptId !== bind.attemptId || r.payload.questionId !== bind.questionId) {
    return { ok: false, reason: "mismatch" };
  }
  return r;
}

// ---- result receipt -----------------------------------------------------

export type ReceiptInput = Omit<ReceiptPayload, "v" | "iat" | "exp">;

export function signReceipt(input: ReceiptInput, nowMs: number = Date.now()): string {
  const iat = seconds(nowMs);
  const payload: ReceiptPayload = { v: 1, ...input, iat, exp: iat + RECEIPT_TTL_SECONDS };
  return sign("receipt", payload);
}

/** Verify signature and expiry, and (when given) that the receipt belongs to `uid`. */
export function verifyReceipt(
  token: unknown,
  bind: { uid?: string } = {},
  nowMs: number = Date.now(),
): Verified<ReceiptPayload> {
  const r = open<ReceiptPayload>("receipt", token, nowMs);
  if (!r.ok) return r;
  if (bind.uid !== undefined && r.payload.uid !== bind.uid) {
    return { ok: false, reason: "wrong_user" };
  }
  return r;
}

// ---- Claude connector (spec 014) ----------------------------------------------

export const CONNECTOR_ACCESS_TTL_SECONDS = 60 * 60;

export interface ConnectorAccessPayload {
  v: 1;
  /** Connection id (a `connector_connections` row). */
  cid: string;
  /** The student the connection belongs to. */
  uid: string;
  /** The resource this token is for: `<origin>/api/mcp`. */
  aud: string;
  iat: number;
  exp: number;
}

/** Access token for the connector: signed, stateless, one hour. Revocation is the connection row. */
export function signConnectorAccessToken(
  input: { cid: string; uid: string; aud: string },
  nowMs: number = Date.now(),
): string {
  const iat = seconds(nowMs);
  const payload: ConnectorAccessPayload = {
    v: 1,
    cid: input.cid,
    uid: input.uid,
    aud: input.aud,
    iat,
    exp: iat + CONNECTOR_ACCESS_TTL_SECONDS,
  };
  return sign("connector-access", payload);
}

export function verifyConnectorAccessToken(
  token: unknown,
  bind: { aud: string },
  nowMs: number = Date.now(),
): Verified<ConnectorAccessPayload> {
  const r = open<ConnectorAccessPayload>("connector-access", token, nowMs);
  if (!r.ok) return r;
  if (
    typeof r.payload.cid !== "string" ||
    typeof r.payload.uid !== "string" ||
    r.payload.aud !== bind.aud
  ) {
    return { ok: false, reason: "mismatch" };
  }
  return r;
}

const CLIENT_ID_PREFIX = "c1.";

/**
 * A client id for a dynamically registered client. It carries the redirect addresses the client
 * registered, signed, so nothing is stored when an unauthenticated caller registers.
 * Form: `c1.<base64url JSON {ru, iat}>.<base64url HMAC>`.
 */
export function signConnectorClientId(redirectUris: string[], nowMs: number = Date.now()): string {
  const body = b64(JSON.stringify({ ru: redirectUris, iat: seconds(nowMs) }));
  const sig = b64(createHmac("sha256", key("connector-client")).update(body).digest());
  return `${CLIENT_ID_PREFIX}${body}.${sig}`;
}

/** The redirect addresses inside a valid client id, or null when it is forged, malformed or oversized. */
export function verifyConnectorClientId(clientId: unknown): string[] | null {
  if (typeof clientId !== "string" || clientId.length > 1024) return null;
  if (!clientId.startsWith(CLIENT_ID_PREFIX)) return null;
  const parts = clientId.slice(CLIENT_ID_PREFIX.length).split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [body, sig] = parts;
  const expected = createHmac("sha256", key("connector-client")).update(body).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { ru?: unknown };
    if (!Array.isArray(parsed.ru) || parsed.ru.length === 0 || parsed.ru.length > 2) return null;
    if (!parsed.ru.every((u) => typeof u === "string")) return null;
    return parsed.ru as string[];
  } catch {
    return null;
  }
}
