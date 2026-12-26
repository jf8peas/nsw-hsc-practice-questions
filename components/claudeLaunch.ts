"use client";

/**
 * Hands the desktop link (claude://…) to the browser. A separate function so a test can watch it: jsdom cannot spy on
 * `window.location.assign`. The browser may refuse a launch that comes after a network request (it wants a recent press);
 * the button shows the browser link and "Prompt copied" at once, so a refused launch costs one more press.
 */
export function launchDesktop(href: string): void {
  window.location.assign(href);
}
