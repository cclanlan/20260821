// Browser-only matching against saved explanations.
// The letter is never uploaded by this module.

export const MATCH_THRESHOLD = 6;
export const MAX_LETTER_CHARS = 20000;

export const DISCLAIMER_EN =
  "Preliminary help only. This is not a CRA filing, not official tax advice, and not a substitute for the firm.";

export const DISCLAIMER_ZH =
  "仅为初步说明。这不是向加拿大税务局（CRA）申报，不是正式税务意见，也不能代替事务所。";

const SCAM_SIGNALS = [
  "gift card",
  "gift cards",
  "bitcoin",
  "cryptocurrency",
  "crypto wallet",
  "itunes",
  "steam card",
  "carte cadeau",
];

const MONTH =
  "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";

const DATE_RE = new RegExp(
  `\\b(?:\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[\\/.-]\\d{1,2}[\\/.-]\\d{2,4}|(?:${MONTH})\\s+\\d{1,2},?\\s+\\d{4}|\\d{1,2}\\s+(?:${MONTH})\\s+\\d{4})\\b`,
  "gi",
);

const AMOUNT_RE =
  /\$\s?\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\b\d{1,3}(?:,\d{3})*\.\d{2}\s?(?:cad|dollars)\b/gi;

const YEAR_RES = [
  /\b(?:tax year|taxation year|année d'imposition)\s*:?\s*(20\d{2})\b/gi,
  /\b(20\d{2})\s+(?:tax|taxation)\s+year\b/gi,
];

export function normalize(text) {
  return String(text || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function firmLabel(name, lang) {
  const clean = String(name || "")
    .replace(/[\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const fallback = lang === "zh" ? "事务所" : "the firm";
  if (!clean || /https?:\/\/|www\./i.test(clean)) return fallback;
  return clean.slice(0, 80);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasCjk(value) {
  return /[\u3400-\u9fff]/.test(value);
}

export function phrasePresent(norm, phrase) {
  if (!phrase) return false;
  if (hasCjk(phrase)) return norm.includes(phrase);
  const pattern = new RegExp(
    `(?:^|[^a-z0-9])${escapeRegExp(phrase)}(?=$|[^a-z0-9])`,
    "i",
  );
  return pattern.test(norm);
}

export function redactSensitive(text) {
  let redacted = false;
  const replace = () => {
    redacted = true;
    return "[redacted]";
  };
  let out = String(text || "").replace(
    /\b(?:sin|social insurance number|numéro d'assurance sociale)\s*[:#]?\s*\d{3}[-\s]?\d{3}[-\s]?\d{3}\b/gi,
    replace,
  );
  out = out.replace(/\b\d{3}[-\s]\d{3}[-\s]\d{3}\b/g, replace);
  return { text: out, redacted };
}

function unique(values, limit = 8) {
  const seen = new Set();
  const out = [];
  for (const value of values) {
    const cleaned = value.replace(/\s+/g, " ").trim();
    const key = cleaned.toLowerCase();
    if (!cleaned || seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= limit) break;
  }
  return out;
}

export function detectFigures(text) {
  const source = String(text || "");
  const dates = unique(source.match(DATE_RE) || []);
  const amounts = unique(source.match(AMOUNT_RE) || []);
  const years = [];
  for (const re of YEAR_RES) {
    re.lastIndex = 0;
    let match;
    while ((match = re.exec(source))) years.push(match[1]);
  }
  return { dates, amounts, years: unique(years) };
}

export function scoreExplanation(norm, explanation) {
  const hits = [];
  for (const keyword of explanation.keywords || []) {
    const phrase = normalize(keyword.phrase);
    if (phrase && phrasePresent(norm, phrase)) hits.push({ ...keyword, phrase });
  }
  hits.sort((a, b) => b.phrase.length - a.phrase.length);
  const accepted = [];
  for (const hit of hits) {
    if (accepted.some((kept) => kept.phrase.includes(hit.phrase))) continue;
    accepted.push(hit);
  }
  return {
    score: accepted.reduce((sum, hit) => sum + hit.weight, 0),
    frenchHits: accepted.filter((hit) => hit.lang === "fr").length,
  };
}

function searchableBlob(explanation) {
  return normalize(
    [
      explanation.titleEn,
      explanation.titleZh,
      explanation.summaryEn,
      explanation.summaryZh,
      ...(explanation.checkEn || []),
      ...(explanation.checkZh || []),
      ...(explanation.nextEn || []),
      ...(explanation.nextZh || []),
      ...(explanation.keywords || []).map((keyword) => keyword.phrase),
    ].join(" \n "),
  );
}

export function searchExplanations(query, list) {
  const q = normalize(query);
  if (!q) return [];
  const terms = q.split(" ").filter((term) => term.length > 2);
  return list
    .map((explanation) => {
      const blob = searchableBlob(explanation);
      const title = normalize(`${explanation.titleEn} ${explanation.titleZh}`);
      let score = 0;
      if (terms.length && !terms.every((term) => blob.includes(term))) return { explanation, score: 0 };
      if (blob.includes(q)) score += 20;
      for (const term of terms) {
        if (blob.includes(term)) score += 5;
        if (title.includes(term)) score += 8;
      }
      for (const keyword of explanation.keywords || []) {
        const phrase = normalize(keyword.phrase);
        if (!phrase) continue;
        if (phrase === q || (q.length > 3 && phrase.includes(q)) || (phrase.length > 3 && q.includes(phrase))) {
          score += 12 + keyword.weight;
        }
      }
      return { explanation, score };
    })
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.explanation.titleEn.localeCompare(b.explanation.titleEn),
    )
    .map((item) => item.explanation);
}

function scamPresent(norm) {
  return SCAM_SIGNALS.some((signal) => phrasePresent(norm, signal));
}

function suppressPairs(ranked) {
  const scoreOf = (id) => ranked.find((item) => item.explanation.id === id)?.score ?? 0;
  let out = ranked.slice();
  if (scoreOf("benefit") >= MATCH_THRESHOLD && scoreOf("benefit") > scoreOf("gst")) {
    out = out.filter((item) => item.explanation.id !== "gst");
  }
  if (scoreOf("gst") >= MATCH_THRESHOLD && scoreOf("gst") >= scoreOf("noa")) {
    out = out.filter((item) => item.explanation.id !== "noa");
  }
  return out;
}

export function matchLetter(raw, list) {
  const original = String(raw || "");
  const truncated = original.length > MAX_LETTER_CHARS;
  const sliced = original.slice(0, MAX_LETTER_CHARS);
  const { text, redacted } = redactSensitive(sliced);
  const norm = normalize(text);
  const detected = detectFigures(text);
  const empty = !norm;
  if (empty) {
    return {
      best: null,
      alternatives: [],
      detected,
      sinRedacted: redacted,
      scam: false,
      french: false,
      truncated,
      empty: true,
    };
  }

  const ranked = suppressPairs(
    list
      .filter((explanation) => explanation.matchable !== false)
      .map((explanation) => ({
        explanation,
        ...scoreExplanation(norm, explanation),
      }))
      .filter((item) => item.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.explanation.specificity - a.explanation.specificity ||
          a.explanation.titleEn.localeCompare(b.explanation.titleEn),
      ),
  );

  const bestItem = ranked[0] && ranked[0].score >= MATCH_THRESHOLD ? ranked[0] : null;
  const alternatives = bestItem
    ? ranked
        .filter((item) => item !== bestItem && item.score >= MATCH_THRESHOLD)
        .slice(0, 2)
        .map((item) => item.explanation)
    : [];

  const cues = {
    refund: phrasePresent(norm, "refund") || phrasePresent(norm, "remboursement"),
    owing:
      phrasePresent(norm, "balance owing") ||
      phrasePresent(norm, "amount owing") ||
      phrasePresent(norm, "amount due") ||
      phrasePresent(norm, "solde dû"),
    nil: phrasePresent(norm, "nil balance") || phrasePresent(norm, "montant nul"),
  };

  return {
    best: bestItem ? bestItem.explanation : null,
    alternatives,
    detected,
    sinRedacted: redacted,
    scam: scamPresent(norm),
    french: Boolean(bestItem && bestItem.frenchHits > 0),
    truncated,
    empty: false,
    cues,
  };
}

function cueSentence(explanation, cues, lang) {
  if (!explanation || !cues) return "";
  const relevant = ["noa", "nor", "statement", "gst"].includes(explanation.id);
  if (!relevant) return "";
  if (lang === "zh") {
    if (cues.refund) return "粘贴的文字里有“退税”（refund）。钱是否会退回，取决于通知上的数字，而不是本页。";
    if (cues.owing) return "粘贴的文字里有尚欠余额。这通常表示 CRA 写了一个应付金额。付款前请事务所核对信上的金额和日期。";
    if (cues.nil) return "粘贴的文字里有零余额（nil）。这通常表示该通知既不退税也不要求付款。请核对写着 nil 的那一行。";
    return "";
  }
  if (cues.refund) {
    return "The pasted text includes the word refund. Whether money comes back depends on the figure on the notice, not on this page.";
  }
  if (cues.owing) {
    return "The pasted text includes a balance owing. That usually means CRA printed an amount to pay. Confirm the amount and the date on the letter with the firm before you pay.";
  }
  if (cues.nil) {
    return "The pasted text includes a nil balance. That usually means this notice shows no refund and no amount to pay. Check the line that says nil.";
  }
  return "";
}

function pushList(blocks, heading, items) {
  blocks.push({ kind: "h", text: heading });
  blocks.push({ kind: "list", items });
}

function applyFirm(line, firm, lang) {
  if (lang === "zh") {
    return firm === "事务所" ? line : String(line).replaceAll("事务所", firm);
  }
  if (firm.toLowerCase() === "the firm") return line;
  return String(line).replace(/the firm/gi, firm);
}

function withFirm(blocks, firm, lang) {
  return blocks.map((block) => {
    if (block.kind === "disclaimer") return block;
    if (block.kind === "list") {
      return { ...block, items: block.items.map((item) => applyFirm(item, firm, lang)) };
    }
    return { ...block, text: applyFirm(block.text, firm, lang) };
  });
}

export function composeReply({
  result,
  explanation,
  lang = "en",
  firmName = "",
  forced = false,
  preparedAt = new Date(),
}) {
  const zh = lang === "zh";
  const firm = firmLabel(firmName, lang);
  const disclaimer = zh ? DISCLAIMER_ZH : DISCLAIMER_EN;
  const chosen = explanation || null;
  const blocks = [];

  blocks.push({
    kind: "title",
    text: zh ? "信函台 — 初步回复" : "Letter desk — preliminary reply",
  });
  blocks.push({
    kind: "meta",
    text: zh
      ? `整理时间：${preparedAt.toLocaleString("zh-CN", { dateStyle: "long", timeStyle: "short" })}`
      : `Prepared: ${preparedAt.toLocaleString("en-CA", { dateStyle: "long", timeStyle: "short" })}`,
  });
  blocks.push({ kind: "disclaimer", text: disclaimer });

  if (result?.scam) {
    blocks.push({
      kind: "warn",
      text: zh
        ? "先停一下：粘贴的文字里有礼品卡、加密货币或其他冒充收税的说法。CRA 已公开说明不会用这种方式收税。在付钱或发送 SIN 之前，先联系事务所。"
        : "Stop first: the pasted text mentions a gift card, cryptocurrency, or another way scammers demand tax. CRA has publicly said it does not collect tax that way. Contact the firm before you pay anyone or send a SIN.",
    });
  }
  if (result?.sinRedacted) {
    blocks.push({
      kind: "warn",
      text: zh
        ? "有一串看起来像社会保险号（SIN）的数字已在写回复前删去。不要把 SIN 放进网站表单或电子邮件。"
        : "A number that looks like a Social Insurance Number was removed before this reply was written. Do not put a SIN in a website form or an email.",
    });
  }
  if (result?.truncated) {
    blocks.push({
      kind: "p",
      text: zh
        ? `只阅读了前 ${MAX_LETTER_CHARS.toLocaleString("zh-CN")} 个字符。`
        : `Only the first ${MAX_LETTER_CHARS.toLocaleString("en-CA")} characters were read.`,
    });
  }
  if (result?.french && !zh) {
    blocks.push({
      kind: "p",
      text: "The pasted text looks French. This reply is an English explanation, not an official translation.",
    });
  }
  if (result?.french && zh) {
    blocks.push({
      kind: "p",
      text: "粘贴的文字看起来是法文。这份回复是中文说明，不是正式译文。",
    });
  }

  if (!chosen) {
    blocks.push({
      kind: "h",
      text: zh ? "还不能判断这是哪一种信" : "This does not match a saved explanation closely enough",
    });
    blocks.push({
      kind: "p",
      text: zh
        ? "这不表示这封信不重要。本页只在文字与已保存的说明足够接近时才命名信的种类。"
        : "That does not mean the letter is unimportant. This page names a letter type only when the wording is close to a saved explanation.",
    });
    pushList(blocks, zh ? "请在原信上自行查看" : "Look for these on the original letter", zh
      ? ["信纸最上方的标题", "任何一个截止日期", "任何一个金额", "CRA 要求你做的事"]
      : [
          "The title at the top of the letter",
          "Any due date",
          "Any dollar amount",
          "What CRA asks you to do",
        ]);
  } else {
    blocks.push({
      kind: "h",
      text: zh ? chosen.titleZh : chosen.titleEn,
    });
    if (forced) {
      blocks.push({
        kind: "p",
        text: zh
          ? "你选用了这条已保存的说明。"
          : "You chose this saved explanation.",
      });
    } else if (result?.best && result.best.id === chosen.id) {
      blocks.push({
        kind: "p",
        text: zh
          ? "根据已保存的说明，粘贴的文字最接近上面这一类。这是对照，不是 CRA 的判定。"
          : "Against the saved explanations, the pasted text is closest to this type. That is a match, not a CRA decision.",
      });
    }
    if (!result || result.empty) {
      blocks.push({
        kind: "p",
        text: zh
          ? "没有粘贴信函，因此没有读取日期或金额。"
          : "No letter was pasted, so no dates or amounts were read.",
      });
    }
    blocks.push({ kind: "p", text: zh ? chosen.summaryZh : chosen.summaryEn });
    const cue = cueSentence(chosen, result?.cues, lang);
    if (cue && !forced) blocks.push({ kind: "p", text: cue });
    if (result?.alternatives?.length && !forced) {
      const names = result.alternatives.map((item) => (zh ? item.titleZh : item.titleEn));
      blocks.push({
        kind: "p",
        text: zh
          ? `部分字句也接近：${names.join("、")}。下面仍按更接近的一类来写。`
          : `Some wording also fits: ${names.join("; ")}. The reply below follows the closer match.`,
      });
    }
    pushList(
      blocks,
      zh ? "请在原信上核对" : "Check these on your letter",
      zh ? chosen.checkZh : chosen.checkEn,
    );
    pushList(blocks, zh ? "下一步" : "What to do next", zh ? chosen.nextZh : chosen.nextEn);
  }

  if (result && !result.empty) {
    const { dates, amounts, years } = result.detected || { dates: [], amounts: [], years: [] };
    if (dates.length || amounts.length || years.length) {
      const bits = [];
      if (years.length) bits.push(zh ? `税年 ${years.join("、")}` : `tax year ${years.join(", ")}`);
      if (dates.length) bits.push(zh ? `日期 ${dates.join("、")}` : `date ${dates.join(", ")}`);
      if (amounts.length) bits.push(zh ? `金额 ${amounts.join("、")}` : `amount ${amounts.join(", ")}`);
      blocks.push({
        kind: "p",
        text: zh
          ? `从你粘贴的文字里原样看到：${bits.join("；")}。这些数字未经 CRA 核对，本页也没有据此计算税款。`
          : `Copied from the text you pasted: ${bits.join("; ")}. These figures were not checked with CRA, and this page did not calculate tax from them.`,
      });
    }
  }

  blocks.push({
    kind: "p",
    text: zh
      ? `本页没有向 CRA 申报，没有把信函上传到服务器，也没有计算税款。在回复、付款或提出异议之前，请联系${firm}。请保留原信。这份回复不是原信的副本。`
      : `This page did not file anything with CRA, did not upload the letter, and did not calculate tax. Contact ${firm} before you reply, pay, or object. Keep the original letter. This reply is not a copy of it.`,
  });
  blocks.push({ kind: "disclaimer", text: disclaimer });

  const stamped = withFirm(blocks, firm, lang);
  const text = stamped
    .map((block) => {
      if (block.kind === "list") return block.items.map((item) => `• ${item}`).join("\n");
      return block.text;
    })
    .join("\n\n");

  return {
    blocks: stamped,
    text,
    title: chosen ? (zh ? chosen.titleZh : chosen.titleEn) : zh ? "未能对应" : "No close match",
  };
}
