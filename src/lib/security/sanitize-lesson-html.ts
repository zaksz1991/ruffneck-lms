import sanitizeHtml from "sanitize-html";

/**
 * Server-side allowlist for HTML stored in public.lessons.content_html.
 * Keep this module in Server Components / server routes only.
 *
 * The policy deliberately excludes scripts, stylesheets, SVG, forms, objects,
 * embeds, event-handler attributes, data: URLs and arbitrary iframe hosts.
 */
const LESSON_HTML_OPTIONS = {
  allowedTags: [
    "a",
    "b",
    "blockquote",
    "br",
    "caption",
    "code",
    "dd",
    "del",
    "details",
    "div",
    "dl",
    "dt",
    "em",
    "figcaption",
    "figure",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "hr",
    "i",
    "iframe",
    "img",
    "li",
    "ol",
    "p",
    "pre",
    "s",
    "span",
    "strong",
    "sub",
    "summary",
    "sup",
    "table",
    "tbody",
    "td",
    "tfoot",
    "th",
    "thead",
    "tr",
    "u",
    "ul",
  ],
  allowedAttributes: {
    "*": ["dir", "lang"],
    a: ["href", "name", "rel", "target", "title"],
    blockquote: ["cite"],
    code: ["class"],
    img: ["alt", "decoding", "height", "loading", "src", "title", "width"],
    iframe: [
      "allowfullscreen",
      "height",
      "loading",
      "referrerpolicy",
      "src",
      "title",
      "width",
    ],
    li: ["value"],
    ol: ["start", "type"],
    pre: ["class"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan", "scope"],
  },
  allowedClasses: {
    code: [
      "language-bash",
      "language-css",
      "language-html",
      "language-javascript",
      "language-js",
      "language-json",
      "language-python",
      "language-sql",
      "language-text",
      "language-ts",
      "language-typescript",
    ],
    pre: [
      "language-bash",
      "language-css",
      "language-html",
      "language-javascript",
      "language-js",
      "language-json",
      "language-python",
      "language-sql",
      "language-text",
      "language-ts",
      "language-typescript",
    ],
  },
  allowedStyles: {
    "*": {
      "font-style": [/^(normal|italic|oblique)$/i],
      "font-weight": [/^(normal|bold|[1-9]00)$/i],
      "text-align": [/^(left|right|center|justify)$/i],
      "text-decoration": [/^(none|underline|line-through)$/i],
    },
    img: {
      height: [/^(auto|\d+(?:\.\d+)?(?:px|%|rem|em))$/i],
      "max-width": [/^(100%|\d+(?:\.\d+)?(?:px|rem|em))$/i],
      width: [/^(auto|\d+(?:\.\d+)?(?:px|%|rem|em))$/i],
    },
  },
  allowedSchemes: ["https", "http", "mailto", "tel"],
  allowedSchemesByTag: {
    iframe: ["https"],
  },
  allowedIframeHostnames: [
    "youtube.com",
    "www.youtube.com",
    "youtube-nocookie.com",
    "www.youtube-nocookie.com",
    "player.vimeo.com",
  ],
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  nestingLimit: 12,
  transformTags: {
    a: (_tagName: string, attributes: Record<string, string>) => {
      const safeAttributes = { ...attributes };
      if (
        safeAttributes.target !== "_blank" &&
        safeAttributes.target !== "_self"
      ) {
        delete safeAttributes.target;
      }
      if (safeAttributes.target === "_blank") {
        safeAttributes.rel = "noopener noreferrer";
      }
      return { tagName: "a", attribs: safeAttributes };
    },
  },
} satisfies sanitizeHtml.IOptions;

/** Returns safe educational HTML for rendering in a server component. */
export function sanitizeLessonHtml(input: string | null | undefined): string {
  if (!input || !input.trim()) {
    return "<p>No lesson content is available yet.</p>";
  }

  return sanitizeHtml(input, LESSON_HTML_OPTIONS);
}
