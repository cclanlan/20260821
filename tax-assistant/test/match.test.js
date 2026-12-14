import test from "node:test";
import assert from "node:assert/strict";
import { explanations } from "../explanations.js";
import {
  DISCLAIMER_EN,
  DISCLAIMER_ZH,
  composeReply,
  firmLabel,
  matchLetter,
  phrasePresent,
  searchExplanations,
} from "../match.js";

const byId = (id) => explanations.find((item) => item.id === id);

test("reassessment does not match the assessment phrase", () => {
  const norm = "notice of reassessment";
  assert.equal(phrasePresent(norm, "reassessment"), true);
  assert.equal(phrasePresent(norm, "notice of assessment"), false);
  assert.equal(phrasePresent(norm, "assessment"), false);
});

test("notice of assessment sample matches NOA and keeps figures", () => {
  const letter = [
    "CANADA REVENUE AGENCY",
    "Notice of Assessment",
    "Tax year: 2024",
    "Date issued: March 14, 2025",
    "We have assessed your income tax return.",
    "Refund: $426.00",
    "zebrafence should not be copied into the reply.",
  ].join("\n");
  const result = matchLetter(letter, explanations);
  assert.equal(result.best.id, "noa");
  assert.equal(result.alternatives.some((item) => item.id === "identity"), false);
  assert.equal(result.sinRedacted, false);
  assert.deepEqual(result.detected.years, ["2024"]);
  assert.ok(result.detected.dates.some((date) => /march 14, 2025/i.test(date)));
  assert.ok(result.detected.amounts.includes("$426.00"));
  assert.equal(result.cues.refund, true);

  const reply = composeReply({ result, explanation: result.best, lang: "en", preparedAt: new Date("2026-12-14T15:00:00Z") });
  assert.equal(reply.title, "Notice of assessment");
  assert.ok(reply.text.includes(DISCLAIMER_EN));
  assert.equal(reply.text.split(DISCLAIMER_EN).length - 1, 2);
  assert.ok(reply.text.includes("$426.00"));
  assert.ok(reply.text.includes("2024"));
  assert.equal(reply.text.includes("zebrafence"), false);
  assert.match(reply.text, /not a CRA filing/i);
});

test("reassessment wins over a mentioned prior assessment", () => {
  const letter = "Notice of Reassessment. This replaces the notice of assessment for tax year 2022. Balance owing: $88.10.";
  const result = matchLetter(letter, explanations);
  assert.equal(result.best.id, "nor");
  assert.ok(result.alternatives.some((item) => item.id === "noa"));
  assert.equal(result.cues.owing, true);
});

test("French nouvelle cotisation matches reassessment", () => {
  const letter = "Avis de nouvelle cotisation\nAnnée d'imposition 2022";
  const result = matchLetter(letter, explanations);
  assert.equal(result.best.id, "nor");
  assert.equal(result.french, true);
  const reply = composeReply({ result, explanation: result.best, lang: "zh" });
  assert.ok(reply.text.includes(DISCLAIMER_ZH));
  assert.ok(reply.text.includes("法文"));
});

test("collections letter outranks a quoted notice and a balance", () => {
  const letter = "Notice of Assessment\nLegal warning\nBalance owing: $50.00\nWe may take legal action.";
  const result = matchLetter(letter, explanations);
  assert.equal(result.best.id, "collection");
});

test("GST/HST credit stays a benefit, not a GST return", () => {
  const letter = "GST/HST credit\nPeriod: July 2025 to June 2026\nPayment $200.00";
  const result = matchLetter(letter, explanations);
  assert.equal(result.best.id, "benefit");
});

test("GST/HST notice of assessment is not a personal income-tax notice", () => {
  const letter = "GST/HST Notice of Assessment\nNet tax: $1,200.00\nReporting period 2024-01-01 to 2024-03-31";
  const result = matchLetter(letter, explanations);
  assert.equal(result.best.id, "gst");
  assert.equal(result.alternatives.some((item) => item.id === "noa"), false);
});

test("a proposal is not treated as a completed reassessment", () => {
  const letter = "Proposal to reassess your return for tax year 2023. Please respond.";
  const result = matchLetter(letter, explanations);
  assert.equal(result.best.id, "proposal");
});

test("the word assessment alone is not enough", () => {
  const result = matchLetter("assessment", explanations);
  assert.equal(result.best, null);
  const reply = composeReply({ result, explanation: null, lang: "en" });
  assert.ok(reply.text.includes("does not match a saved explanation"));
  assert.ok(reply.text.includes(DISCLAIMER_EN));
  assert.equal(reply.text.includes("assessment"), false);
});

test("unrelated text does not echo the letter", () => {
  const result = matchLetter("Hello, the picnic is on Saturday near the river.", explanations);
  assert.equal(result.best, null);
  const reply = composeReply({ result, explanation: null });
  assert.equal(reply.text.includes("picnic"), false);
});

test("a social insurance number is removed and never repeated", () => {
  const letter = "Notice of Assessment\nSIN: 123-456-789\nTax year: 2023\nRefund: $10.00";
  const result = matchLetter(letter, explanations);
  assert.equal(result.sinRedacted, true);
  assert.equal(result.best.id, "noa");
  const reply = composeReply({ result, explanation: result.best });
  assert.equal(reply.text.includes("123-456-789"), false);
  assert.equal(reply.text.includes("123456789"), false);
  assert.match(reply.text, /Social Insurance Number/);
});

test("spaced social insurance number is removed", () => {
  const result = matchLetter("Please confirm your identity. 130 000 000", explanations);
  assert.equal(result.sinRedacted, true);
  assert.equal(result.best.id, "identity");
});

test("gift card demand warns before any letter type", () => {
  const letter = "Notice of Assessment\nPay with a gift card today or officers will visit.";
  const result = matchLetter(letter, explanations);
  assert.equal(result.scam, true);
  assert.equal(result.best.id, "noa");
  const reply = composeReply({ result, explanation: result.best });
  const warning = reply.blocks.find((block) => block.kind === "warn");
  assert.ok(warning.text.startsWith("Stop first"));
  assert.ok(reply.text.indexOf("Stop first") < reply.text.indexOf("Notice of assessment"));
});

test("search finds saved explanations in English and Chinese", () => {
  assert.equal(searchExplanations("", explanations).length, 0);
  const benefit = searchExplanations("child benefit", explanations);
  assert.equal(benefit[0].id, "benefit");
  assert.equal(benefit.some((item) => item.id === "gst"), false);
  const zh = searchExplanations("评估通知", explanations);
  assert.equal(zh[0].id, "noa");
  const scam = searchExplanations("gift card", explanations);
  assert.equal(scam[0].id, "scam");
  assert.equal(searchExplanations("zzzz-no-such-letter", explanations).length, 0);
});

test("a website address is not used as the firm name", () => {
  assert.equal(firmLabel("https://example.com/tax", "en"), "the firm");
  assert.equal(firmLabel("www.example.com", "zh"), "事务所");
  assert.equal(firmLabel("  North Wind  ", "en"), "North Wind");
  const result = matchLetter("Notice of Assessment\nTax year: 2024\nRefund: $5.00", explanations);
  const reply = composeReply({
    result,
    explanation: result.best,
    firmName: "https://not-a-real-site.example",
    lang: "en",
  });
  assert.equal(reply.text.includes("https://"), false);
  assert.ok(reply.text.includes("Contact the firm"));
  assert.ok(reply.text.includes(DISCLAIMER_EN));
});

test("a set firm name is used, and the disclaimer stays exact", () => {
  const result = matchLetter("Instalment reminder\nInstalment payment of $800.00 is due June 15, 2025.\nTax year: 2025", explanations);
  assert.equal(result.best.id, "instalment");
  const reply = composeReply({ result, explanation: byId("instalment"), firmName: "North Wind" });
  assert.match(reply.text, /Contact North Wind/);
  assert.ok(reply.text.includes(DISCLAIMER_EN));
  const disclaimerBlocks = reply.blocks.filter((block) => block.kind === "disclaimer");
  assert.equal(disclaimerBlocks.length, 2);
  assert.ok(disclaimerBlocks.every((block) => block.text === DISCLAIMER_EN));
});

test("choosing an explanation without a letter does not invent figures", () => {
  const result = matchLetter("   ", explanations);
  assert.equal(result.empty, true);
  const reply = composeReply({
    result,
    explanation: byId("benefit"),
    forced: true,
    lang: "en",
  });
  assert.equal(reply.title, "Benefit and credit notice");
  assert.match(reply.text, /No letter was pasted/);
  assert.equal(reply.text.includes("$"), false);
  assert.ok(reply.text.includes(DISCLAIMER_EN));
});

test("installment spelling still matches", () => {
  const result = matchLetter("Installment reminder for the coming year.", explanations);
  assert.equal(result.best.id, "instalment");
});
