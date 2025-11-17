import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitizes HTML content to prevent XSS attacks
 * Uses DOMPurify with safe defaults
 */
export function sanitizeHtmlContent(content: string): string {
  if (!content) return '';

  // Configure DOMPurify to allow common formatting tags
  // but strip dangerous elements and scripts
  const clean = DOMPurify.sanitize(content, {
    ALLOWED_TAGS: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'br', 'span', 'div',
      'strong', 'b', 'em', 'i', 'u', 's',
      'ol', 'ul', 'li',
      'blockquote',
      'a',
      'img',
      'code', 'pre',
      'hr'
    ],
    ALLOWED_ATTR: [
      'href', 'src', 'alt', 'title', 'class',
      'target', 'rel'
    ],
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: ['script', 'style', 'iframe', 'embed', 'object'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onblur'],
  });

  return clean;
}

/**
 * Sanitizes plain text input by stripping HTML tags
 */
export function sanitizePlainText(text: string): string {
  if (!text) return '';

  const div = document.createElement('div');
  div.textContent = text;
  return div.textContent || '';
}

/**
 * Hook to safely render sanitized HTML content
 */
export function useSanitizedHtml(content: string) {
  return {
    __html: sanitizeHtmlContent(content)
  };
}
