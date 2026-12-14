import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import {
  decodeTextBytes,
  fileKind,
  joinLetter,
  textFromDocxBytes,
  textFromDocxXml,
  textFromPdfBytes,
  textFromPdfContent,
  textFromRtf,
} from "../intake.js";

test("a later page is added after text already in the box", () => {
  assert.equal(joinLetter("", "  Notice of Assessment  "), "Notice of Assessment");
  assert.equal(joinLetter("Page one\n", "Page two"), "Page one\n\nPage two");
  assert.equal(joinLetter("Page one", "   "), "Page one");
});

test("file names choose a reader", () => {
  assert.equal(fileKind("letter.txt", "text/plain"), "text");
  assert.equal(fileKind("letter.PDF", "application/pdf"), "pdf");
  assert.equal(fileKind("letter.docx", ""), "docx");
  assert.equal(fileKind("page.JPG", ""), "image");
  assert.equal(fileKind("scan.png", "image/png"), "image");
  assert.equal(fileKind("notes.rtf", ""), "rtf");
  assert.equal(fileKind("mystery.bin", "application/octet-stream"), "unknown");
});

test("pdf operators become plain text", () => {
  const content = "BT (Notice of Assessment) Tj (Tax year: ) Tj (2024) Tj ET [(Balance ) 20 (owing)] TJ <4E6F74696365> Tj";
  const text = textFromPdfContent(content);
  assert.match(text, /Notice of Assessment/);
  assert.match(text, /Tax year:/);
  assert.match(text, /2024/);
  assert.match(text, /Balance owing/);
  assert.match(text, /Notice/);
});

test("a flate pdf stream is read without leaving the decoder", async () => {
  const plain = "BT (Notice of Reassessment) Tj ET";
  const compressed = deflateRawSync(Buffer.from(plain, "latin1"));
  const header = `1 0 obj << /Length ${compressed.length} /Filter /FlateDecode >> stream\n`;
  const bytes = new Uint8Array(Buffer.concat([
    Buffer.from(header, "latin1"),
    compressed,
    Buffer.from("\nendstream endobj", "latin1"),
  ]));
  const text = await textFromPdfBytes(bytes);
  assert.match(text, /Notice of Reassessment/);
});

test("a word document xml and a stored zip are read", async () => {
  const xml = "<w:p><w:r><w:t>Notice of Assessment</w:t></w:r></w:p><w:p><w:r><w:t>Tax year: 2024</w:t></w:r></w:p>";
  assert.match(textFromDocxXml(xml), /Notice of Assessment\nTax year: 2024/);
  const name = new TextEncoder().encode("word/document.xml");
  const data = new TextEncoder().encode(xml);
  const header = new Uint8Array(30 + name.length + data.length);
  header[0] = 0x50; header[1] = 0x4b; header[2] = 0x03; header[3] = 0x04;
  header[4] = 20;
  header[18] = data.length & 255;
  header[22] = data.length & 255;
  header[26] = name.length & 255;
  header.set(name, 30);
  header.set(data, 30 + name.length);
  const text = await textFromDocxBytes(header);
  assert.match(text, /Notice of Assessment/);
  assert.match(text, /Tax year: 2024/);
});

test("rtf and utf-8 text bytes decode", () => {
  assert.match(textFromRtf("{\\rtf1 Notice of Assessment\\par Tax year: 2024}"), /Notice of Assessment\nTax year: 2024/);
  const bom = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode("Notice of Assessment")]);
  assert.equal(decodeTextBytes(bom), "Notice of Assessment");
});
