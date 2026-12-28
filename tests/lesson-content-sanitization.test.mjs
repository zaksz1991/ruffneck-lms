import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeLessonHtml } from "../src/lib/security/sanitize-lesson-html.ts";

test("removes script elements and their executable content", () => {
  const output = sanitizeLessonHtml(
    '<p>Lesson</p><script>alert("xss")</script>'
  );
  assert.match(output, /<p>Lesson<\/p>/);
  assert.doesNotMatch(output, /<script|alert\(/i);
});

test("removes event-handler attributes", () => {
  const output = sanitizeLessonHtml(
    '<p onclick="alert(1)">Read this</p><img src="https://cdn.example.test/a.png" onerror="alert(1)" alt="A chart">'
  );
  assert.doesNotMatch(output, /onclick|onerror/i);
  assert.match(output, /alt="A chart"/);
});

test("removes javascript and data URL schemes", () => {
  const output = sanitizeLessonHtml(
    '<a href="javascript:alert(1)">bad link</a><img src="data:image/svg+xml,<svg onload=alert(1)>" alt="bad">'
  );
  assert.doesNotMatch(output, /javascript:|data:image/i);
});

test("keeps normal lesson formatting and safe external links", () => {
  const output = sanitizeLessonHtml(
    '<h2>Introduction</h2><p><strong>Important</strong> <em>concept</em>.</p><a href="https://example.com" target="_blank">Reference</a><ul><li>One</li></ul>'
  );
  assert.match(output, /<h2>Introduction<\/h2>/);
  assert.match(output, /<strong>Important<\/strong>/);
  assert.match(output, /<em>concept<\/em>/);
  assert.match(output, /rel="noopener noreferrer"/);
  assert.match(output, /<li>One<\/li>/);
});

test("allows only approved HTTPS video iframe hosts", () => {
  const allowed = sanitizeLessonHtml(
    '<iframe src="https://www.youtube.com/embed/abcdefghijk" title="Lesson video"></iframe>'
  );
  const denied = sanitizeLessonHtml(
    '<iframe src="https://attacker.example.test/embed/video" title="Untrusted"></iframe>'
  );
  assert.match(allowed, /youtube\.com\/embed/);
  assert.doesNotMatch(denied, /attacker\.example\.test/);
});

test("preserves tables and code blocks while removing unsafe CSS", () => {
  const output = sanitizeLessonHtml(
    '<table><tr><th scope="col">Topic</th></tr><tr><td>AI</td></tr></table><pre class="language-javascript"><code class="language-javascript">const x = 1;</code></pre><p style="position:fixed;z-index:9999;text-align:center">Safe text</p>'
  );
  assert.match(output, /<table>/);
  assert.match(output, /scope="col"/);
  assert.match(output, /language-javascript/);
  assert.doesNotMatch(output, /position:|z-index:/i);
  assert.match(output, /text-align:center/i);
});

test("returns a safe fallback for missing content", () => {
  assert.equal(
    sanitizeLessonHtml(null),
    "<p>No lesson content is available yet.</p>"
  );
  assert.equal(
    sanitizeLessonHtml("   "),
    "<p>No lesson content is available yet.</p>"
  );
});
