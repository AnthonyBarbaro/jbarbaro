import assert from "node:assert/strict";
import test from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { AccessibilityProvider } from "@/components/ui/AccessibilityProvider";

test("footer hides newsletter enrollment while retaining shopping and appointment links", () => {
  const markup = renderToStaticMarkup(
    createElement(AccessibilityProvider, null, createElement(SiteFooter)),
  );

  assert.doesNotMatch(markup, /<form\b|type="email"|newsletter|verified reviews/i);
  assert.doesNotMatch(markup, /Based on|\/ 5\.0|Client Trust/);
  assert.match(markup, /Help &amp; Policies/);
  assert.match(markup, /href="\/shop"/);
  assert.match(markup, /href="\/schedule-appointment"/);
  assert.match(markup, /aria-controls="accessibility-widget-panel"/);
});

test("footer location cards link to their store pages and keep separate phone links", () => {
  const markup = renderToStaticMarkup(
    createElement(AccessibilityProvider, null, createElement(SiteFooter)),
  );
  const cards = markup.match(/<article\b.*?<\/article>/g) ?? [];

  assert.equal(cards.length, 2);
  assert.match(cards[0], /href="\/location\/partridge-creek">The Mall at Partridge Creek<\/a>/);
  assert.match(cards[0], /href="tel:[^"]*5862867400">586-286-7400<\/a>/);
  assert.match(cards[1], /href="\/location\/great-lakes-crossing-outlet">Great Lakes Crossing Outlet<\/a>/);
  assert.match(cards[1], /href="tel:[^"]*2483322323">248-332-2323<\/a>/);
});
