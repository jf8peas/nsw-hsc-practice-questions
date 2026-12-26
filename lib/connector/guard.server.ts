import "server-only";

import { hasDeclaredAdult } from "@/lib/adult-declaration.server";
import { DbUnavailableError, dbCall } from "@/lib/db/index.server";
import { getConnection } from "@/lib/db/queries/connector.server";

import { logConnector, type ConnectorOutcome } from "./log.server";

// THE guard (spec 014 FR-002, FR-003, FR-004, FR-029). withStudent() is the only way a tool is registered. For every
// call it loads the connection the access token names, then reads the 18+ declaration from the database (never a
// flag in a token), failing closed, and only then runs the tool with the owner's id from the VERIFIED TOKEN, never
// from the tool's input. Each refusal is text only and carries no student data.

export interface ConnectorAuth {
  /** The student, from the verified access token. */
  uid: string;
  /** The connection, from the verified access token. */
  cid: string;
}

export interface ToolOutput {
  text: string;
  /** Marks a tool-level error reply (e.g. nothing found). */
  isError?: boolean;
  /** Defaults to "ok". */
  outcome?: Extract<ConnectorOutcome, "ok" | "not_found">;
}

export interface ToolReply {
  [key: string]: unknown;
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

export const NO_CONNECTION_TEXT =
  "The student's connection to NSW HSC Practice is no longer active. They can add it again from the connector's web address.";
export const NOT_DECLARED_TEXT =
  "This connector is for students who are 18 or over. The student can confirm this on the Account page of NSW HSC Practice. No results can be shown.";
export const UNAVAILABLE_TEXT = "NSW HSC Practice cannot be reached right now. Please try again shortly. No results can be shown.";
export const FAILED_TEXT = "NSW HSC Practice could not complete that request. Please try again. No results can be shown.";

const reply = (text: string, isError = false): ToolReply => ({ content: [{ type: "text", text }], ...(isError ? { isError: true } : {}) });

export const GUARDED = Symbol.for("nsw-hsc.connector.guarded");

export type GuardedTool<I> = ((auth: ConnectorAuth, input: I) => Promise<ToolReply>) & { [GUARDED]: true; toolName: string };

export function withStudent<I>(
  toolName: string,
  handler: (ctx: { userId: string }, input: I) => Promise<ToolOutput>,
): GuardedTool<I> {
  const guarded = async (auth: ConnectorAuth, input: I): Promise<ToolReply> => {
    const started = Date.now();
    let outcome: ConnectorOutcome = "error";
    try {
      const connection = await dbCall((db) => getConnection(db, auth.cid, auth.uid));
      if (!connection) {
        outcome = "no_connection";
        return reply(NO_CONNECTION_TEXT, true);
      }
      // the declaration is read from the database on every call; false also covers "cannot be checked"
      if (!(await hasDeclaredAdult(auth.uid))) {
        outcome = "not_declared";
        return reply(NOT_DECLARED_TEXT, true);
      }
      const out = await handler({ userId: auth.uid }, input);
      outcome = out.outcome ?? "ok";
      return reply(out.text, out.isError === true);
    } catch (error) {
      if (error instanceof DbUnavailableError) {
        outcome = "db_unavailable";
        return reply(UNAVAILABLE_TEXT, true);
      }
      // never the error's message: it could carry a student's text
      console.error("connector tool failed:", error instanceof Error ? error.name : "unknown error");
      return reply(FAILED_TEXT, true);
    } finally {
      logConnector({ tool: toolName, outcome, userId: auth.uid, durationMs: Date.now() - started });
    }
  };
  return Object.assign(guarded, { [GUARDED]: true as const, toolName });
}

export const isGuarded = (fn: unknown): boolean => typeof fn === "function" && (fn as { [GUARDED]?: boolean })[GUARDED] === true;
