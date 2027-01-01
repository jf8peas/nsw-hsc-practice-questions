// Helpers for tests that inspect a server component's element tree (spec 016 page tests):
// the page is called as a function and its tree searched, not rendered in a browser.

import { createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import type { Unit } from "@/lib/types";

/** A unit created `n` whole days ago, far from the 14-day archive boundary, for page fixtures. */
export function fixtureUnit(
  id: string,
  over: Partial<Pick<Unit, "year" | "subject" | "created" | "title" | "order">> = {},
): Unit {
  return {
    id,
    year: "Year 12",
    subject: "physics",
    topic: "Fixtures",
    type: "Topic Quiz",
    title: id,
    description: "",
    created: "2026-01-01",
    order: 0,
    questions: [],
    ...over,
  };
}

export function findAll(node: ReactNode, match: (el: ReactElement) => boolean, out: ReactElement[] = []) {
  if (Array.isArray(node)) node.forEach((n) => findAll(n, match, out));
  else if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>;
    if (match(el)) out.push(el);
    findAll(el.props.children, match, out);
  }
  return out;
}

/** All string text inside an element tree. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) return textOf((node as ReactElement<{ children?: ReactNode }>).props.children);
  return "";
}

export const named = (name: string) => (el: ReactElement) =>
  typeof el.type === "function" && (el.type as { name?: string }).name === name;

export const withClass = (tag: string, cls: string) => (el: ReactElement) =>
  el.type === tag && String((el.props as { className?: string }).className ?? "").split(/\s+/).includes(cls);

/** Every UnitCard in the tree, rendered to real markup. */
export async function renderUnitCards(tree: ReactNode): Promise<string[]> {
  const { UnitCard } = await import("@/components/UnitCard");
  return findAll(tree, named("UnitCard")).map((el) => renderToStaticMarkup(createElement(UnitCard, el.props as never)));
}

export const cardFor = (cards: string[], unitId: string) => cards.find((c) => c.includes(`/unit/${unitId}`)) ?? "";

/** The "Show all" switch anchors in the tree. */
export const switchEls = (tree: ReactNode) => findAll(tree, withClass("a", "show-all-switch"));

/** The `backHref` the page gave its Shell. */
export function backHrefOf(tree: ReactNode): string | undefined {
  const [shell] = findAll(tree, named("Shell"));
  return (shell?.props as { backHref?: string } | undefined)?.backHref;
}
