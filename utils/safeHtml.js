import DOMPurify from "isomorphic-dompurify";
import Parser from "html-react-parser";

// Allow tags that react-simple-wysiwyg emits, plus common content tags.
// Block javascript:/data: URL schemes via ALLOWED_URI_REGEXP.
const PURIFY_CONFIG = {
  ALLOWED_TAGS: [
    "b", "i", "u", "em", "strong", "s", "strike", "sub", "sup",
    "p", "br", "hr", "div", "span",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "li",
    "a", "blockquote", "pre", "code",
    "table", "thead", "tbody", "tr", "th", "td",
    "img",
  ],
  ALLOWED_ATTR: [
    "href", "target", "rel", "src", "alt", "title", "class", "style",
    "width", "height", "colspan", "rowspan",
  ],
  ALLOW_DATA_ATTR: false,
  ALLOWED_URI_REGEXP: /^(?:https?|mailto|tel):/i,
};

/**
 * Sanitize HTML then parse to React elements.
 * Drop-in replacement for `Parser(html)` that blocks XSS payloads
 * (javascript: URLs, iframes, event handlers, etc).
 */
export default function safeParse(html) {
  if (!html) return null;
  const clean = DOMPurify.sanitize(html, PURIFY_CONFIG);
  return Parser(clean);
}
