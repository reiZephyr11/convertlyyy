function decodeBase64(value) {
  try {
    const bytes = Uint8Array.from(atob(value.replace(/\s/g, '')), (character) => character.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Enter valid Base64 data containing UTF-8 text.');
  }
}

function formatHtml(source) {
  const tokens = source.match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g) ?? [];
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  let depth = 0;
  return tokens.map((token) => {
    const trimmed = token.trim();
    if (!trimmed) return '';
    if (/^<\//.test(trimmed)) depth = Math.max(0, depth - 1);
    const line = `${'  '.repeat(depth)}${trimmed}`;
    const openingTag = trimmed.match(/^<([a-zA-Z][\w:-]*)\b[^>]*>$/);
    if (openingTag && !/\/\s*>$/.test(trimmed) && !voidTags.has(openingTag[1].toLowerCase())) depth += 1;
    return line;
  }).filter(Boolean).join('\n');
}

function minifyHtml(source) {
  const preserved = [];
  const withoutComments = source.replace(/<!--[\s\S]*?-->/g, '');
  const protectedSource = withoutComments.replace(/<(pre|textarea|script|style)\b[\s\S]*?<\/\1\s*>/gi, (block) => {
    const marker = `__CONVERTLY_BLOCK_${preserved.length}__`;
    preserved.push(block);
    return marker;
  });
  return protectedSource.replace(/>\s+</g, '><').replace(/[\t\r\n ]{2,}/g, ' ').trim()
    .replace(/__CONVERTLY_BLOCK_(\d+)__/g, (_, index) => preserved[Number(index)]);
}

export function convertDeveloper(id, input) {
  if (!input.trim()) throw new Error('Enter data to convert.');
  switch (id) {
    case 'json-format':
      try { return JSON.stringify(JSON.parse(input), null, 2); }
      catch (error) { throw new Error(`Invalid JSON: ${error.message}`); }
    case 'json-minify':
      try { return JSON.stringify(JSON.parse(input)); }
      catch (error) { throw new Error(`Invalid JSON: ${error.message}`); }
    case 'base64-encode': {
      const bytes = new TextEncoder().encode(input);
      let binary = '';
      for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
      }
      return btoa(binary);
    }
    case 'base64-decode': return decodeBase64(input);
    case 'url-encode': return encodeURIComponent(input);
    case 'url-decode':
      try { return decodeURIComponent(input.replaceAll('+', ' ')); }
      catch { throw new Error('Enter a valid URL-encoded string.'); }
    case 'html-format': return formatHtml(input);
    case 'html-minify': return minifyHtml(input);
    default: throw new Error('Unsupported developer tool.');
  }
}
