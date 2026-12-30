import test from "node:test";
import assert from "node:assert/strict";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildHowToSchema,
  buildWebAppSchema,
  serializeJsonLd,
} from "../lib/schema.js";

test("Schema builders produce valid Schema.org structures", () => {
  const app = buildWebAppSchema({ name: "PhotoReady", description: "Desc", path: "/editor" });
  assert.equal(app["@type"], "WebApplication");
  assert.equal(app.isAccessibleForFree, true);
  assert.equal(app.offers.price, "0");

  const faq = buildFaqSchema([{ q: "Q1?", a: "A1" }]);
  assert.equal(faq["@type"], "FAQPage");
  assert.equal(faq.mainEntity.length, 1);

  const bc = buildBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Tools", path: "/tools" }]);
  assert.equal(bc["@type"], "BreadcrumbList");
  assert.equal(bc.itemListElement[1].position, 2);

  const howTo = buildHowToSchema({
    name: "Steps",
    description: "How",
    steps: [{ name: "Step 1", text: "Upload" }],
  });
  assert.equal(howTo["@type"], "HowTo");
  assert.equal(howTo.step.length, 1);
});

test("serializeJsonLd escapes '<' to prevent script tag breakout", () => {
  const out = serializeJsonLd({ text: "</script><script>alert(1)</script>" });
  assert.equal(out.includes("<"), false);
  assert.ok(out.includes("\\u003c/script>"));
});
