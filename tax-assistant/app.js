import { siteConfig } from "./config.js";
import { explanations } from "./explanations.js";
import { composeReply, matchLetter, searchExplanations } from "./match.js";

const STRINGS = {
  en: {
    mark: "Letter desk",
    sub: "Paste a CRA letter. Get a plain-language reply you can keep.",
    disclaimer: "Preliminary help only. This is not a CRA filing, not official tax advice, and not a substitute for the firm.",
    disclaimerMore: "CRA is the Canada Revenue Agency. The letter stays in this browser. This page does not upload it.",
    letterHeading: "The letter",
    letterNote: "Lay the letter here. Take your social insurance number out first if it is printed on it.",
    letterLabel: "CRA letter",
    write: "Write a reply",
    sample: "Try a sample letter",
    clearLetter: "Clear letter",
    privacy: "Clear letter removes the paste. A reply already on screen stays until you replace it. Nothing on this page is sent to CRA.",
    replyHeading: "Your reply",
    replyNote: "Take this with you. It is not a copy of the letter.",
    replyEmpty: "A reply will appear here after you paste a letter or choose a saved explanation.",
    needLetter: "Paste a letter first, or choose a saved explanation below.",
    copy: "Copy",
    download: "Download",
    keep: "Keep on this browser",
    print: "Print",
    copied: "Copied. The disclaimer is included.",
    copyFailed: "Copy did not work in this browser. Use Download.",
    downloaded: "Downloaded. The disclaimer is in the file.",
    kept: "Kept on this browser only. It is not sent anywhere.",
    alreadyKept: "That reply is already the newest one kept here.",
    keepFailed: "This browser would not store it. Copy or download the reply instead.",
    keptHeading: "Kept on this browser",
    openKept: "Open",
    deleteKept: "Delete",
    searchHeading: "Saved explanations",
    searchNote: "Search the explanations saved with this page, or browse the list.",
    queryLabel: "Search saved explanations",
    queryPlaceholder: "Try “notice of assessment” or “child benefit”",
    countAll: (n) => `${n} saved explanations`,
    countSome: (n) => (n === 1 ? "1 match" : `${n} matches`),
    noResults: "No saved explanation uses that wording.",
    useThis: "Make this the reply",
    previewNote: "This is a saved explanation. It becomes a reply you can keep only after you use the button.",
    mountSummary: "For the firm: put this on the website",
    pageTitle: "Letter desk — preliminary CRA letter help",
    langGroup: "Language",
  },
  zh: {
    mark: "信函台",
    sub: "粘贴一封 CRA 信函，得到一份可以留存的白话回复。",
    disclaimer: "仅为初步说明。这不是向加拿大税务局（CRA）申报，不是正式税务意见，也不能代替事务所。",
    disclaimerMore: "CRA 即加拿大税务局。信函只留在这个浏览器里。本页不会上传它。",
    letterHeading: "信函",
    letterNote: "把信放在这里。如果信上印有社会保险号（SIN），请先删掉。",
    letterLabel: "CRA 信函",
    write: "写成回复",
    sample: "试用一封样例信",
    clearLetter: "清除信函",
    privacy: "清除信函会去掉粘贴的内容。屏幕上已有的回复会保留到你替换它为止。本页不会把任何内容发给 CRA。",
    replyHeading: "你的回复",
    replyNote: "可以把这份回复带走。它不是原信的副本。",
    replyEmpty: "粘贴信函或选择一条已保存的说明后，回复会出现在这里。",
    needLetter: "请先粘贴信函，或在下面选择一条已保存的说明。",
    copy: "复制",
    download: "下载",
    keep: "留在此浏览器",
    print: "打印",
    copied: "已复制。免责声明包含在内。",
    copyFailed: "这个浏览器未能复制。请改用下载。",
    downloaded: "已下载。免责声明写在文件里。",
    kept: "只留在此浏览器中，没有发送到别处。",
    alreadyKept: "这条回复已经是此处保存的最新一条。",
    keepFailed: "此浏览器无法保存。请改为复制或下载。",
    keptHeading: "留在此浏览器的回复",
    openKept: "打开",
    deleteKept: "删除",
    searchHeading: "已保存的说明",
    searchNote: "搜索随本页保存的说明，或浏览列表。",
    queryLabel: "搜索已保存的说明",
    queryPlaceholder: "试试“评估通知”或“儿童福利”",
    countAll: (n) => `${n} 条已保存的说明`,
    countSome: (n) => `${n} 条相符`,
    noResults: "没有已保存的说明使用这种措辞。",
    useThis: "用这条做成回复",
    previewNote: "这是一条已保存的说明。按下按钮之后，才会变成可以留存的回复。",
    mountSummary: "给事务所：放到网站上",
    pageTitle: "信函台 — CRA 信函的初步说明",
    langGroup: "语言",
  },
};

const SAMPLE = [
  "CANADA REVENUE AGENCY",
  "Notice of Assessment",
  "",
  "Tax year: 2024",
  "Date issued: March 14, 2025",
  "",
  "We have assessed your income tax return.",
  "",
  "Refund: $426.00",
  "",
  "This sample is fictional. It is not a real CRA letter.",
].join("\n");

const KEPT_KEY = "cra-letter-desk-kept";
const LANG_KEY = "cra-letter-desk-lang";
const IFRAME_SNIPPET = `<iframe
  src="YOUR_SITE/tax-assistant/index.html?embed=1"
  title="Letter desk"
  style="width:100%;min-height:720px;border:0">
</iframe>`;

const $ = (id) => document.getElementById(id);

const params = new URLSearchParams(location.search);
const embed = params.get("embed") === "1";
let lang = params.get("lang") === "zh" || params.get("lang") === "en"
  ? params.get("lang")
  : localStorage.getItem(LANG_KEY) || "en";
if (lang !== "zh") lang = "en";

let current = null;
let lastRequest = null;
let selectedId = null;

if (embed) document.body.classList.add("is-embed");

function t(key) {
  return STRINGS[lang][key];
}

function readKept() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEPT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.text).slice(0, 20) : [];
  } catch {
    return [];
  }
}

function writeKept(items) {
  localStorage.setItem(KEPT_KEY, JSON.stringify(items.slice(0, 20)));
}

function setStatus(message) {
  $("action-status").textContent = message || "";
}

function applyChrome() {
  const s = STRINGS[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  document.title = s.pageTitle;
  $("mark").textContent = s.mark;
  $("sub").textContent = s.sub;
  $("disclaimer-line").textContent = s.disclaimer;
  $("disclaimer-more").textContent = s.disclaimerMore;
  $("letter-heading").textContent = s.letterHeading;
  $("letter-note").textContent = s.letterNote;
  $("letter-label").textContent = s.letterLabel;
  $("letter-text").setAttribute("aria-label", s.letterLabel);
  $("write").textContent = s.write;
  $("sample").textContent = s.sample;
  $("clear-letter").textContent = s.clearLetter;
  $("privacy").textContent = s.privacy;
  $("reply-heading").textContent = s.replyHeading;
  $("reply-note").textContent = s.replyNote;
  $("copy").textContent = s.copy;
  $("download").textContent = s.download;
  $("keep").textContent = s.keep;
  $("print").textContent = s.print;
  $("kept-heading").textContent = s.keptHeading;
  $("search-heading").textContent = s.searchHeading;
  $("search-note").textContent = s.searchNote;
  $("query-label").textContent = s.queryLabel;
  $("query").placeholder = s.queryPlaceholder;
  $("mount-summary").textContent = s.mountSummary;
  document.querySelector(".lang").setAttribute("aria-label", s.langGroup);
  $("lang-en").setAttribute("aria-pressed", lang === "en" ? "true" : "false");
  $("lang-zh").setAttribute("aria-pressed", lang === "zh" ? "true" : "false");
  const empty = $("reply-body").querySelector(".placeholder");
  if (empty) empty.textContent = s.replyEmpty;
  renderMount();
  renderCatalog();
  renderKept();
  if (selectedId) showPreview(explanations.find((item) => item.id === selectedId));
}

function renderMount() {
  const body = $("mount-body");
  body.replaceChildren();
  const paragraphs = lang === "zh"
    ? [
        "公司网站地址还没有确定。不要猜一个网址。",
        "把 tax-assistant 整个文件夹放到网站上，再用 iframe 嵌入。YOUR_SITE 要换成真实地址。只复制 index.html 不够，它会加载旁边的文件。",
        "托管页面必须允许 iframe。可选：在 config.js 里填写 firmName。留空则会写成“事务所”。不要把网址写进 firmName。",
      ]
    : [
        "The company website address is not set. Do not invent one.",
        "Host the whole tax-assistant folder, then embed it with an iframe. Replace YOUR_SITE with the real address. Copying index.html alone is not enough; it loads the files beside it.",
        "The host page must allow iframes. Optional: set firmName in config.js. Leave it blank to say “the firm.” Do not put a web address in firmName.",
      ];
  for (const text of paragraphs) {
    const p = document.createElement("p");
    p.textContent = text;
    body.appendChild(p);
  }
  const pre = document.createElement("pre");
  const code = document.createElement("code");
  code.textContent = IFRAME_SNIPPET;
  pre.appendChild(code);
  body.appendChild(pre);
  const resize = document.createElement("p");
  resize.textContent = lang === "zh"
    ? "嵌入模式会向父页面发送 { source: \"cra-letter-desk\", height }，其中没有信函内容。父页面可以按这个高度调整 iframe。"
    : "Embed mode posts { source: \"cra-letter-desk\", height } to the parent page. The message has no letter text. The parent can size the iframe from that height.";
  body.appendChild(resize);
}

function renderReply(composed) {
  current = composed;
  const body = $("reply-body");
  body.replaceChildren();
  for (const block of composed.blocks) {
    if (block.kind === "list") {
      const ul = document.createElement("ul");
      for (const item of block.items) {
        const li = document.createElement("li");
        li.textContent = item;
        ul.appendChild(li);
      }
      body.appendChild(ul);
      continue;
    }
    const el = document.createElement(block.kind === "title" ? "h3" : block.kind === "h" ? "h4" : "p");
    if (block.kind === "disclaimer") el.className = "reply-disclaimer";
    if (block.kind === "warn") el.className = "warn";
    if (block.kind === "meta") el.className = "sheet-note";
    el.textContent = block.text;
    body.appendChild(el);
  }
  $("reply-actions").hidden = false;
  setStatus("");
}

function showPlain(text, title) {
  current = { text, title, blocks: [] };
  const body = $("reply-body");
  body.replaceChildren();
  const pre = document.createElement("pre");
  pre.className = "kept-text";
  pre.textContent = text;
  body.appendChild(pre);
  $("reply-actions").hidden = false;
  setStatus("");
}

function showPlaceholder(message) {
  current = null;
  lastRequest = null;
  const body = $("reply-body");
  body.replaceChildren();
  const p = document.createElement("p");
  p.className = "placeholder";
  p.textContent = message || t("replyEmpty");
  body.appendChild(p);
  $("reply-actions").hidden = true;
}

function writeReply(forcedId, letterSnapshot) {
  const raw = letterSnapshot !== undefined ? letterSnapshot : $("letter-text").value;
  if (!forcedId && !String(raw).trim()) {
    showPlaceholder(t("needLetter"));
    return;
  }
  const result = matchLetter(raw, explanations);
  const explanation = forcedId
    ? explanations.find((item) => item.id === forcedId) || null
    : result.best;
  lastRequest = { forcedId: forcedId || null, letter: raw };
  renderReply(composeReply({
    result,
    explanation,
    lang,
    firmName: siteConfig.firmName,
    forced: Boolean(forcedId),
  }));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("reply").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

function catalogItems() {
  const query = $("query").value.trim();
  if (!query) return explanations;
  return searchExplanations(query, explanations);
}

function renderCatalog() {
  const query = $("query").value.trim();
  const items = catalogItems();
  const count = $("count");
  const list = $("results");
  list.replaceChildren();
  if (query && items.length === 0) {
    count.textContent = t("noResults");
    return;
  }
  count.textContent = query ? t("countSome")(items.length) : t("countAll")(items.length);
  for (const item of items) {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "explain-hit";
    if (item.id === selectedId) button.setAttribute("aria-current", "true");
    const title = document.createElement("strong");
    title.textContent = lang === "zh" ? item.titleZh : item.titleEn;
    const summary = document.createElement("span");
    const full = lang === "zh" ? item.summaryZh : item.summaryEn;
    summary.textContent = full.length > 140 ? `${full.slice(0, 140)}…` : full;
    button.append(title, summary);
    button.addEventListener("click", () => {
      selectedId = item.id;
      renderCatalog();
      showPreview(item);
    });
    li.appendChild(button);
    list.appendChild(li);
  }
}

function showPreview(item) {
  if (!item) return;
  const preview = $("preview");
  preview.hidden = false;
  preview.replaceChildren();
  const heading = document.createElement("h3");
  heading.textContent = lang === "zh" ? item.titleZh : item.titleEn;
  const note = document.createElement("p");
  note.className = "sheet-note";
  note.textContent = t("previewNote");
  const summary = document.createElement("p");
  summary.textContent = lang === "zh" ? item.summaryZh : item.summaryEn;
  const use = document.createElement("button");
  use.type = "button";
  use.className = "use";
  use.textContent = t("useThis");
  use.addEventListener("click", () => writeReply(item.id));
  preview.append(heading, note, summary, use);
}

function renderKept() {
  const items = readKept();
  const wrap = $("kept-wrap");
  const list = $("kept");
  list.replaceChildren();
  wrap.hidden = items.length === 0;
  for (const item of items) {
    const li = document.createElement("li");
    li.className = "kept";
    const open = document.createElement("button");
    open.type = "button";
    open.className = "open";
    open.textContent = `${t("openKept")}: ${item.title || ""}`;
    open.addEventListener("click", () => showPlain(item.text, item.title));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = t("deleteKept");
    remove.addEventListener("click", () => {
      writeKept(readKept().filter((kept) => kept.id !== item.id));
      renderKept();
    });
    li.append(open, remove);
    list.appendChild(li);
  }
}

async function copyReply() {
  if (!current?.text) return;
  try {
    await navigator.clipboard.writeText(current.text);
    setStatus(t("copied"));
  } catch {
    const area = document.createElement("textarea");
    area.value = current.text;
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    setStatus(ok ? t("copied") : t("copyFailed"));
  }
}

function downloadReply() {
  if (!current?.text) return;
  const blob = new Blob([current.text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cra-letter-reply.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setStatus(t("downloaded"));
}

function keepReply() {
  if (!current?.text) return;
  try {
    const items = readKept();
    if (items[0]?.text === current.text) {
      setStatus(t("alreadyKept"));
      return;
    }
    items.unshift({
      id: `${Date.now()}`,
      title: current.title || t("replyHeading"),
      text: current.text,
      at: new Date().toISOString(),
    });
    writeKept(items);
    renderKept();
    setStatus(t("kept"));
  } catch {
    setStatus(t("keepFailed"));
  }
}

function publishHeight() {
  if (!embed || window.parent === window) return;
  const height = Math.ceil(document.documentElement.scrollHeight);
  window.parent.postMessage({ source: "cra-letter-desk", height }, "*");
}

$("letter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  writeReply(null);
});

$("sample").addEventListener("click", () => {
  $("letter-text").value = SAMPLE;
  $("letter-text").focus();
});

$("clear-letter").addEventListener("click", () => {
  $("letter-text").value = "";
  $("letter-text").focus();
});

$("copy").addEventListener("click", () => { copyReply(); });
$("download").addEventListener("click", downloadReply);
$("keep").addEventListener("click", keepReply);
$("print").addEventListener("click", () => window.print());

$("query").addEventListener("input", () => {
  selectedId = null;
  $("preview").hidden = true;
  renderCatalog();
});

$("lang-en").addEventListener("click", () => setLang("en"));
$("lang-zh").addEventListener("click", () => setLang("zh"));

function setLang(next) {
  lang = next === "zh" ? "zh" : "en";
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
  applyChrome();
  if (lastRequest) writeReply(lastRequest.forcedId, lastRequest.letter);
}

applyChrome();
publishHeight();
window.addEventListener("resize", publishHeight);
if ("ResizeObserver" in window) {
  new ResizeObserver(publishHeight).observe(document.body);
}
