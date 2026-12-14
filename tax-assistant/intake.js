// Read a letter from a file in the browser. Nothing here sends the file anywhere.

export const MAX_FILE_BYTES = 12 * 1024 * 1024;

export function joinLetter(existing, addition) {
  const next = String(addition || "").replace(/\u0000/g, "").trim();
  if (!next) return String(existing || "");
  const prior = String(existing || "").replace(/\s+$/u, "");
  if (!prior) return next;
  return `${prior}\n\n${next}`;
}

export function fileKind(name, type) {
  const filename = String(name || "").toLowerCase();
  const mime = String(type || "").toLowerCase();
  if (mime.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|tif|tiff)$/.test(filename)) return "image";
  if (mime === "application/pdf" || filename.endsWith(".pdf")) return "pdf";
  if (filename.endsWith(".docx") || mime.includes("wordprocessingml")) return "docx";
  if (filename.endsWith(".rtf") || mime === "application/rtf" || mime === "text/rtf") return "rtf";
  if (mime.startsWith("text/") || /\.(txt|text|md|csv|log)$/.test(filename)) return "text";
  return "unknown";
}

export function decodeTextBytes(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (data.length >= 3 && data[0] === 0xef && data[1] === 0xbb && data[2] === 0xbf) {
    return new TextDecoder("utf-8").decode(data.subarray(3));
  }
  if (data.length >= 2 && data[0] === 0xff && data[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(data.subarray(2));
  }
  return new TextDecoder("utf-8").decode(data);
}

export function looksLikeText(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const sample = data.subarray(0, 4000);
  if (!sample.length) return false;
  let odd = 0;
  for (const byte of sample) {
    if (byte === 0) return false;
    if (byte < 9 || (byte > 13 && byte < 32)) odd += 1;
  }
  return odd / sample.length < 0.08;
}

export function textFromRtf(rtf) {
  return String(rtf || "")
    .replace(/\\par[d]?/g, "\n")
    .replace(/\\'[0-9a-fA-F]{2}/g, (match) => String.fromCharCode(parseInt(match.slice(2), 16)))
    .replace(/\\[a-z]+-?\d* ?/gi, "")
    .replace(/[{}]/g, "")
    .replace(/[ \t]*\n[ \t]*/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function textFromDocxXml(xml) {
  return String(xml || "")
    .replace(/<w:tab\/>/g, "\t")
    .replace(/<w:br\/>/g, "\n")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function unescapePdfString(body) {
  let out = "";
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const next = body[i + 1];
    if (next === undefined) break;
    i += 1;
    if (next === "n") out += "\n";
    else if (next === "r") out += "\r";
    else if (next === "t") out += "\t";
    else if (next === "(" || next === ")" || next === "\\") out += next;
    else if (next >= "0" && next <= "7") {
      let oct = next;
      for (let k = 0; k < 2 && body[i + 1] >= "0" && body[i + 1] <= "7"; k += 1) {
        i += 1;
        oct += body[i];
      }
      out += String.fromCharCode(parseInt(oct, 8));
    } else out += next;
  }
  return out;
}

function hexToText(hex) {
  const clean = hex.replace(/\s+/g, "");
  if (clean.length < 2 || clean.length % 2) return "";
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  const zeros = bytes.filter((byte, index) => index % 2 === 0 && byte === 0).length;
  if (bytes.length >= 4 && zeros > bytes.length / 4) return new TextDecoder("utf-16be").decode(bytes);
  return new TextDecoder("latin1").decode(bytes);
}

export function textFromPdfContent(content) {
  const source = String(content || "");
  const parts = [];
  const literal = /\(((?:\\.|[^\\)])*)\)\s*Tj/g;
  const hex = /<([0-9A-Fa-f\s]+)>\s*Tj/g;
  const arrays = /\[([\s\S]*?)\]\s*TJ/g;
  let match;
  while ((match = literal.exec(source))) parts.push({ index: match.index, text: unescapePdfString(match[1]) });
  while ((match = hex.exec(source))) parts.push({ index: match.index, text: hexToText(match[1]) });
  while ((match = arrays.exec(source))) {
    const inner = match[1];
    const strings = /\(((?:\\.|[^\\)])*)\)/g;
    let piece;
    let chunk = "";
    while ((piece = strings.exec(inner))) chunk += unescapePdfString(piece[1]);
    if (chunk) parts.push({ index: match.index, text: chunk });
  }
  parts.sort((a, b) => a.index - b.index);
  return parts
    .map((part) => part.text)
    .join(" ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function latin1(bytes) {
  return new TextDecoder("latin1").decode(bytes);
}

function u16(data, offset) {
  return data[offset] | (data[offset + 1] << 8);
}

function u32(data, offset) {
  return (data[offset] | (data[offset + 1] << 8) | (data[offset + 2] << 16) | (data[offset + 3] << 24)) >>> 0;
}

async function inflateRaw(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function findBytes(data, needle, from) {
  outer: for (let i = from; i <= data.length - needle.length; i += 1) {
    for (let j = 0; j < needle.length; j += 1) {
      if (data[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

const END_STREAM = [101, 110, 100, 115, 116, 114, 101, 97, 109]; // endstream

export async function textFromPdfBytes(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const chunks = [];
  let i = 0;
  while (i < data.length - 6) {
    if (data[i] !== 115 || data[i + 1] !== 116 || data[i + 2] !== 114 || data[i + 3] !== 101 || data[i + 4] !== 97 || data[i + 5] !== 109) {
      i += 1;
      continue;
    }
    let start = i + 6;
    if (data[start] === 13 && data[start + 1] === 10) start += 2;
    else if (data[start] === 10 || data[start] === 13) start += 1;
    const dict = latin1(data.subarray(Math.max(0, i - 400), i));
    const lengthMatch = /\/Length\s+(\d+)/.exec(dict);
    let end = lengthMatch ? start + Number(lengthMatch[1]) : -1;
    if (end < 0 || end > data.length || findBytes(data, END_STREAM, end) !== end && latin1(data.subarray(end, end + 20)).indexOf("endstream") === -1) {
      end = findBytes(data, END_STREAM, start);
    }
    if (end < 0) break;
    const slice = data.subarray(start, end);
    let text = "";
    if (dict.includes("FlateDecode")) {
      try {
        text = latin1(await inflateRaw(slice));
      } catch {
        text = "";
      }
    } else if (!dict.includes("/Image")) {
      text = latin1(slice);
    }
    const extracted = textFromPdfContent(text);
    if (extracted) chunks.push(extracted);
    i = end + END_STREAM.length;
  }
  return chunks.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export async function unzip(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const files = {};
  let offset = 0;
  while (offset + 30 <= data.length && u32(data, offset) === 0x04034b50) {
    const flags = u16(data, offset + 6);
    const method = u16(data, offset + 8);
    let compressedSize = u32(data, offset + 18);
    const nameLength = u16(data, offset + 26);
    const extraLength = u16(data, offset + 28);
    const nameStart = offset + 30;
    const name = new TextDecoder().decode(data.subarray(nameStart, nameStart + nameLength));
    const dataStart = nameStart + nameLength + extraLength;
    if ((flags & 8) !== 0 && compressedSize === 0) {
      const next = findBytes(data, [0x50, 0x4b], dataStart + 4);
      compressedSize = next < 0 ? data.length - dataStart : next - dataStart;
    }
    const dataEnd = Math.min(data.length, dataStart + compressedSize);
    const compressed = data.subarray(dataStart, dataEnd);
    if (method === 0) files[name] = compressed;
    else if (method === 8) files[name] = await inflateRaw(compressed);
    offset = dataEnd;
    if ((flags & 8) !== 0) {
      const after = offset;
      if (u32(data, after) === 0x08074b50) offset = after + 16;
    }
  }
  return files;
}

export async function textFromDocxBytes(bytes) {
  const files = await unzip(bytes);
  const xml = files["word/document.xml"];
  if (!xml) return "";
  return textFromDocxXml(new TextDecoder("utf-8").decode(xml));
}
