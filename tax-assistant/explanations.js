// Saved explanations for common Canada Revenue Agency letters.
// Matching uses `keywords` (longer phrases win). Search uses the titles,
// summaries, checks, next steps, and keyword phrases.
// `matchable: false` items appear in search only.

export const explanations = [
  {
    id: "collection",
    specificity: 9,
    titleEn: "Collections letter",
    titleZh: "催收信",
    summaryEn:
      "A collections letter means CRA is pursuing an amount it already treats as unpaid. It is more urgent than a first notice of assessment. The amount and the deadline to use are the ones printed on the letter. This page cannot negotiate with CRA or set up a payment plan.",
    summaryZh:
      "催收信表示加拿大税务局（CRA）正在追讨它认为尚未付清的金额，语气通常比第一次评估通知更急。应以信上印的金额和截止日期为准。本页不能代你与 CRA 谈判，也不能安排付款计划。",
    checkEn: [
      "The account and tax year printed on the letter",
      "The balance it says is unpaid, and any pay-by or contact-by date",
      "Whether a payment you already made is missing from the letter",
    ],
    checkZh: [
      "信上的账户和税年",
      "信上写的未付余额，以及付款或联系的截止日期",
      "你已经付过的款项是否没有出现在信上",
    ],
    nextEn: [
      "Contact the firm promptly and bring the letter.",
      "Do not ignore a date printed on the letter.",
      "Pay only the amount the firm confirms, using a channel the firm recognizes as CRA.",
    ],
    nextZh: [
      "尽快联系事务所，并带上这封信。",
      "不要忽视信上印的日期。",
      "只支付事务所确认的金额，并使用事务所认可的 CRA 渠道。",
    ],
    keywords: [
      { phrase: "legal warning", weight: 14 },
      { phrase: "requirement to pay", weight: 14 },
      { phrase: "we may take legal action", weight: 12 },
      { phrase: "collections section", weight: 12 },
      { phrase: "collection action", weight: 10 },
      { phrase: "recouvrement", weight: 10, lang: "fr" },
    ],
  },
  {
    id: "identity",
    specificity: 8,
    titleEn: "Identity confirmation",
    titleZh: "身份确认",
    summaryEn:
      "An identity letter asks you to prove who you are before CRA will finish a return or change an account. CRA does send letters like this. People pretending to be CRA do too. Do not email a social insurance number or a photo of identification. Do not pay with a gift card or cryptocurrency.",
    summaryZh:
      "身份确认信要求你证明自己是谁，CRA 才会办完申报或更改账户。CRA 确实会发这类信，冒充 CRA 的人也会。不要用电子邮件发送社会保险号（SIN）或证件照片。不要用礼品卡或加密货币付款。",
    checkEn: [
      "What the letter asks you to provide, and by which date",
      "Whether you were already expecting a review of this return",
      "Any demand to pay immediately by gift card, cryptocurrency, or a transfer to a person",
    ],
    checkZh: [
      "信上要求提供什么，以及截止日期",
      "你是否本来就在等这次申报被复核",
      "是否要求立刻用礼品卡、加密货币或转给个人来付款",
    ],
    nextEn: [
      "Show the letter to the firm before you send identification.",
      "Use a phone number from the letter only if the firm agrees it is a real CRA channel.",
      "If the message threatens arrest unless you pay a gift card today, stop and contact the firm.",
    ],
    nextZh: [
      "在寄出身份证明之前，先把信给事务所看。",
      "只有事务所确认信上的电话是 CRA 的正规渠道时，才使用该电话。",
      "如果对方威胁你今天不买礼品卡付款就会被捕，请停下来并联系事务所。",
    ],
    keywords: [
      { phrase: "confirm your identity", weight: 12 },
      { phrase: "proof of identity", weight: 12 },
      { phrase: "identity verification", weight: 10 },
      { phrase: "confirmation d'identité", weight: 12, lang: "fr" },
      { phrase: "social insurance number", weight: 3 },
    ],
  },
  {
    id: "proposal",
    specificity: 7,
    titleEn: "Proposal to reassess",
    titleZh: "拟重新评估",
    summaryEn:
      "A proposal letter says CRA intends to change a return and usually gives you time to respond before it issues a notice of reassessment. It is not the reassessment yet. If you do nothing, CRA may assess the change described in the letter. The date to answer is the date printed on the letter.",
    summaryZh:
      "拟重新评估的信表示 CRA 打算修改一份申报，通常会给你一段时间回应，然后才发出重新评估通知。它本身还不是重新评估。如果你不回应，CRA 可能会按信中的说明作出评估。回复日期以信上印的日期为准。",
    checkEn: [
      "The tax year and the change CRA describes",
      "The date your response must arrive",
      "Any documents the letter asks you to send",
    ],
    checkZh: [
      "税年，以及 CRA 描述的改动",
      "你的回复必须送达的日期",
      "信上要求你寄出的文件",
    ],
    nextEn: [
      "Have the firm read the proposed change before you agree or ignore it.",
      "Reply by the date on the letter if you want CRA to see your explanation first.",
      "Keep a copy of whatever you send.",
    ],
    nextZh: [
      "在你同意或置之不理之前，请事务所阅读拟作的改动。",
      "如果你希望 CRA 先看到你的说明，请在信上的日期前回复。",
      "保留你寄出的每份材料的副本。",
    ],
    keywords: [
      { phrase: "proposal to reassess", weight: 14 },
      { phrase: "proposed reassessment", weight: 12 },
      { phrase: "we propose to reassess", weight: 12 },
      { phrase: "proposition de nouvelle cotisation", weight: 12, lang: "fr" },
    ],
  },
  {
    id: "nor",
    specificity: 6,
    titleEn: "Notice of reassessment",
    titleZh: "重新评估通知",
    summaryEn:
      "A notice of reassessment means CRA changed a return it had already assessed. The new figures replace the earlier ones for that year. Read the explanation of changes on the notice. If you disagree, people usually count the time to object from the date on the notice. For many income tax notices that period is 90 days. Have the firm confirm the date on yours before you rely on that count.",
    summaryZh:
      "重新评估通知表示 CRA 修改了它已经评估过的申报。该税年以新数字取代先前的数字。请阅读通知上的变更说明。如果你不同意，异议期限通常从通知上的日期起算。许多所得税通知的期限是 90 天。在依赖这个算法之前，请事务所核对你这封通知上的日期。",
    checkEn: [
      "The tax year, the date of the notice, and the explanation of changes",
      "Whether the result is a refund, a balance owing, or neither",
      "The objection wording and any date the notice itself prints",
    ],
    checkZh: [
      "税年、通知日期，以及变更说明",
      "结果是退税、尚欠余额，还是两者都不是",
      "通知上关于异议的文字，以及通知本身印出的任何日期",
    ],
    nextEn: [
      "Compare this notice with the earlier notice for the same year.",
      "Ask the firm whether an objection is worth filing, and confirm the deadline from the date on this notice.",
      "The firm can also tell you whether a late objection is still possible. This page will not file one.",
    ],
    nextZh: [
      "把这份通知和同一税年早先的通知对比。",
      "询问事务所是否值得提出异议，并按本通知上的日期确认截止日期。",
      "事务所也可以告诉你逾期异议是否仍有可能。本页不会代你提交异议。",
    ],
    keywords: [
      { phrase: "notice of reassessment", weight: 12 },
      { phrase: "avis de nouvelle cotisation", weight: 12, lang: "fr" },
      { phrase: "reassessment", weight: 8 },
      { phrase: "nouvelle cotisation", weight: 8, lang: "fr" },
    ],
  },
  {
    id: "noa",
    specificity: 5,
    titleEn: "Notice of assessment",
    titleZh: "评估通知",
    summaryEn:
      "A notice of assessment is CRA's statement of the result after it processes a return. It shows CRA's figures for that tax year and whether CRA calculates a refund, a balance owing, or neither. It is the result of a return, not a new filing. This page cannot tell you whether the figures are right.",
    summaryZh:
      "评估通知是 CRA 处理完一份申报后给出的结果说明。它列出该税年 CRA 采用的数字，以及 CRA 算出的是退税、尚欠余额，还是两者都不是。它是申报的结果，不是一份新的申报。本页无法判断这些数字是否正确。",
    checkEn: [
      "The tax year and the date issued",
      "The refund, the balance owing, or the nil result printed on the notice",
      "Any line that says CRA changed something you reported",
    ],
    checkZh: [
      "税年和签发日期",
      "通知上印的退税、尚欠余额或零余额",
      "是否有一行写明 CRA 改动了你申报的内容",
    ],
    nextEn: [
      "Compare the notice with the return that was filed.",
      "If you disagree, ask the firm about an objection. For many income tax notices the period is 90 days from the date on the notice. Confirm that date with the firm.",
      "If the notice shows a balance owing, do not pay a different figure that this page might seem to suggest. This page does not calculate tax.",
    ],
    nextZh: [
      "把通知和已经提交的申报对比。",
      "如果你不同意，向事务所询问异议。许多所得税通知的期限是通知日期起 90 天。请事务所确认这个日期。",
      "如果通知显示尚欠余额，不要去付一个本页似乎暗示的其他数字。本页不计算税款。",
    ],
    keywords: [
      { phrase: "notice of assessment", weight: 10 },
      { phrase: "avis de cotisation", weight: 10, lang: "fr" },
      { phrase: "assessed your income tax return", weight: 8 },
      { phrase: "we have assessed your return", weight: 8 },
    ],
  },
  {
    id: "gst",
    specificity: 5,
    titleEn: "GST/HST notice",
    titleZh: "GST/HST 通知",
    summaryEn:
      "A GST/HST notice is about the goods and services tax or harmonized sales tax account. That account is separate from an individual income-tax notice. Check the reporting period and the amount on the notice. A personal GST/HST credit is a different letter from this business notice.",
    summaryZh:
      "GST/HST 通知针对商品及服务税或统一销售税账户，和个人所得税通知不是同一件事。请核对通知上的申报期和金额。发给个人的 GST/HST 抵免是另一种信；请搜索“福利”查看那一种。",
    checkEn: [
      "Whether the letter says GST/HST and shows a reporting period",
      "The net tax or balance printed for that period",
      "That it is not only a GST/HST credit payment to an individual",
    ],
    checkZh: [
      "信上是否写明 GST/HST，并有一个申报期",
      "该期间印出的净税额或余额",
      "它是不是仅仅一笔发给个人的 GST/HST 抵免",
    ],
    nextEn: [
      "Match the period to the GST/HST return the business filed.",
      "Have the firm review the amount before you pay or adjust the return.",
      "Keep this separate from a personal notice of assessment unless the firm says they belong together.",
    ],
    nextZh: [
      "把该期间和企业已提交的 GST/HST 申报对应起来。",
      "在付款或调整申报之前，请事务所核对金额。",
      "除非事务所说应当放在一起，否则不要把它和个人评估通知混为一谈。",
    ],
    keywords: [
      { phrase: "gst/hst notice of assessment", weight: 14 },
      { phrase: "gst/hst return", weight: 10 },
      { phrase: "net tax", weight: 8 },
      { phrase: "tps/tvh", weight: 8, lang: "fr" },
    ],
  },
  {
    id: "excess",
    specificity: 5,
    titleEn: "TFSA or RRSP excess",
    titleZh: "TFSA 或 RRSP 超额",
    summaryEn:
      "An excess-contribution letter says a TFSA or an RRSP amount went over the room CRA has on file. The letter should state the excess. Tax can apply for each month an excess stays in the account. This page will not compute that tax. Have the firm read the account type and the figures before you withdraw or pay.",
    summaryZh:
      "超额供款信表示 TFSA 或 RRSP 的金额超过了 CRA 记录的额度。信上应写明超额部分。超额留在账户里的每个月都可能产生税款。本页不会计算这笔税。在取出或付款之前，请事务所看账户类型和数字。",
    checkEn: [
      "Whether the letter says TFSA or RRSP",
      "The excess amount and the months the letter lists",
      "Any tax CRA already calculated on the letter",
    ],
    checkZh: [
      "信上写的是 TFSA 还是 RRSP",
      "超额金额，以及信上列出的月份",
      "信上 CRA 是否已经算出一笔税款",
    ],
    nextEn: [
      "Do not withdraw or move the money until the firm has read the letter. The right step depends on the account.",
      "Bring CRA's figure. Do not substitute a figure from this page.",
      "Ask the firm what to pay and what, if anything, to remove.",
    ],
    nextZh: [
      "在事务所读完这封信之前，不要取出或转移这笔钱。正确做法取决于账户类型。",
      "以 CRA 信上的数字为准。不要改用本页上的数字。",
      "询问事务所应支付什么，以及是否需要、需要取出什么。",
    ],
    keywords: [
      { phrase: "excess contribution", weight: 10 },
      { phrase: "tfsa excess", weight: 12 },
      { phrase: "rrsp excess", weight: 12 },
      { phrase: "excess amount in your tfsa", weight: 12 },
      { phrase: "cotisation excédentaire", weight: 10, lang: "fr" },
      { phrase: "celi", weight: 6, lang: "fr" },
    ],
  },
  {
    id: "statement",
    specificity: 4,
    titleEn: "Statement of account",
    titleZh: "账户对账单",
    summaryEn:
      "A statement of account lists amounts CRA says were charged, paid, or are still outstanding. It can include interest CRA has already added. Match the tax year and the balance to a notice if you have one. This page does not calculate a balance and will not tell you a new amount to pay.",
    summaryZh:
      "账户对账单列出 CRA 认为已入账、已支付或仍未结清的金额，其中可以包括 CRA 已经加上的利息。如果手头有评估通知，请把税年和余额与通知核对。本页不计算余额，也不会告诉你一个新的应付金额。",
    checkEn: [
      "The account, the tax year, and the statement date",
      "The previous balance, new charges, payments, and the balance it says remains",
      "A pay-by date, if one is printed",
    ],
    checkZh: [
      "账户、税年和对账日期",
      "先前余额、新的收费、已付款，以及信上写的剩余余额",
      "如果印了付款日期，请看这一行",
    ],
    nextEn: [
      "Compare the statement with your notices and your payment records.",
      "Ask the firm before you pay, especially if a payment is missing.",
      "Keep the statement with the notice for the same period.",
    ],
    nextZh: [
      "把对账单和你的通知、付款记录对比。",
      "付款前先问事务所，尤其是当你认为有一笔付款没有入账时。",
      "把对账单和同一期间的通知放在一起保存。",
    ],
    keywords: [
      { phrase: "statement of account", weight: 12 },
      { phrase: "relevé de compte", weight: 12, lang: "fr" },
      { phrase: "balance owing", weight: 5 },
      { phrase: "amount owing", weight: 5 },
    ],
  },
  {
    id: "processing",
    specificity: 4,
    titleEn: "Processing review",
    titleZh: "处理中复核",
    summaryEn:
      "A processing review happens before CRA finishes the return. The return is still in progress. There may be no refund and no balance until CRA later issues a notice of assessment. Reply with what the letter asks for, by the date it prints.",
    summaryZh:
      "处理中复核发生在 CRA 办完这份申报之前。申报仍在处理。在 CRA 之后发出评估通知之前，可能既没有退税也没有余额。请按信上印的日期，提供信中要求的材料。",
    checkEn: [
      "That the letter says the return is still being processed or reviewed before assessment",
      "The documents or answers it requests",
      "The date your reply must arrive",
    ],
    checkZh: [
      "信上是否写明申报仍在评估前的处理或复核中",
      "它要求的文件或答复",
      "回复必须送达的日期",
    ],
    nextEn: [
      "Send only what the letter asks for, and keep a copy.",
      "Have the firm look if you do not have a document it names.",
      "Wait for the notice of assessment before treating a refund as final.",
    ],
    nextZh: [
      "只寄出信上要求的材料，并留一份副本。",
      "如果缺少信中点名的文件，请事务所看一看。",
      "在评估通知发出之前，不要把退税当成已经确定。",
    ],
    keywords: [
      { phrase: "processing review", weight: 12 },
      { phrase: "before we assess", weight: 8 },
      { phrase: "return is being processed", weight: 8 },
      { phrase: "examen du traitement", weight: 10, lang: "fr" },
    ],
  },
  {
    id: "review",
    specificity: 4,
    titleEn: "Request for documents",
    titleZh: "索取文件",
    summaryEn:
      "A review letter means CRA wants documents or answers before it will accept a claim or finish a check. By itself it is not a new assessment. The date on the letter is the one to use. Send what it asks for and keep a copy of the package.",
    summaryZh:
      "复核信表示 CRA 在接受某项申报或完成核查之前，需要文件或答复。它本身不是一份新的评估。日期以信上印的为准。寄出它要求的材料，并保留整套副本。",
    checkEn: [
      "The tax year and the claim or line CRA is asking about",
      "The list of documents",
      "The date the documents must arrive",
    ],
    checkZh: [
      "税年，以及 CRA 询问的申报项目或行次",
      "文件清单",
      "文件必须送达的日期",
    ],
    nextEn: [
      "Gather the listed documents. Have the firm check the package before you send it if the claim is large or unclear.",
      "Do not send your social insurance number by email.",
      "If you cannot meet the date, ask the firm how to tell CRA before the date passes.",
    ],
    nextZh: [
      "按清单准备文件。如果金额大或说不清楚，寄出前请事务所看一遍。",
      "不要用电子邮件发送社会保险号。",
      "如果来不及在日期前寄出，请事务所告诉你如何在到期前通知 CRA。",
    ],
    keywords: [
      { phrase: "request for information", weight: 12 },
      { phrase: "please provide the following", weight: 8 },
      { phrase: "supporting documents", weight: 8 },
      { phrase: "we are reviewing", weight: 6 },
      { phrase: "demande de renseignements", weight: 12, lang: "fr" },
    ],
  },
  {
    id: "instalment",
    specificity: 3,
    titleEn: "Instalment reminder",
    titleZh: "分期预缴提醒",
    summaryEn:
      "An instalment reminder is a schedule of payments CRA expects during the year, often because last year's tax was above CRA's threshold. Use the amounts and dates printed on the reminder. It is not a reassessment of a return you already filed, unless the same envelope also contains a notice that says so.",
    summaryZh:
      "分期预缴提醒是 CRA 期望你在年内支付的时间表，通常是因为上一年度的税款超过了 CRA 的门槛。金额和日期以提醒信上印的为准。它本身不是对你已提交申报的重新评估，除非同一个信封里另有一份写明重新评估的通知。",
    checkEn: [
      "Each instalment amount and its due date",
      "The tax year the reminder applies to",
      "Whether you already paid one of the listed instalments",
    ],
    checkZh: [
      "每一笔分期的金额和到期日",
      "这份提醒对应的税年",
      "列出的某一期你是否已经付过",
    ],
    nextEn: [
      "Have the firm confirm you are required to pay instalments before you pay the printed amounts.",
      "CRA's threshold changes. Do not use a dollar figure from memory or from this page.",
      "Keep the reminder with your payment receipts.",
    ],
    nextZh: [
      "在按印出的金额付款之前，请事务所确认你确实需要分期预缴。",
      "CRA 的门槛会变。不要凭记忆或本页上的数字来确定金额。",
      "把提醒信和付款收据放在一起。",
    ],
    keywords: [
      { phrase: "instalment reminder", weight: 12 },
      { phrase: "installment reminder", weight: 12 },
      { phrase: "instalment payment", weight: 8 },
      { phrase: "installment payment", weight: 8 },
      { phrase: "acomptes provisionnels", weight: 12, lang: "fr" },
    ],
  },
  {
    id: "benefit",
    specificity: 3,
    titleEn: "Benefit and credit notice",
    titleZh: "福利与抵免通知",
    summaryEn:
      "Benefit and credit letters cover payments such as the Canada child benefit or the GST/HST credit. They usually explain entitlement for a period, not an income-tax bill. Check the benefit name, the period, and whether CRA asks you to confirm income, marital status, or children. A change in those facts can change the payment.",
    summaryZh:
      "福利与抵免信涉及加拿大儿童福利金或 GST/HST 抵免等款项。它们通常说明某一期间的领取资格，而不是一张所得税账单。请核对福利名称、期间，以及 CRA 是否要求你确认收入、婚姻状况或子女情况。这些事实一变，款项就可能变。",
    checkEn: [
      "The benefit name and the period",
      "The payment amount printed for that period",
      "Any request to confirm marital status, children, or income",
    ],
    checkZh: [
      "福利名称和期间",
      "该期间印出的支付金额",
      "是否要求确认婚姻状况、子女或收入",
    ],
    nextEn: [
      "If your household details changed, tell the firm before assuming the payment will stay the same.",
      "Do not treat a GST/HST credit letter as a GST/HST return for a business.",
      "Keep the letter with the identification CRA used for the benefit, but do not email that identification.",
    ],
    nextZh: [
      "如果家庭情况有变，不要假定款项不变，先告诉事务所。",
      "不要把 GST/HST 抵免信当成企业的 GST/HST 申报。",
      "把信和 CRA 用于这项福利的身份资料放在一起，但不要用电子邮件发送身份资料。",
    ],
    keywords: [
      { phrase: "canada child benefit", weight: 12 },
      { phrase: "allocation canadienne pour enfants", weight: 12, lang: "fr" },
      { phrase: "gst/hst credit", weight: 12 },
      { phrase: "crédit pour la tps/tvh", weight: 12, lang: "fr" },
      { phrase: "canada workers benefit", weight: 10 },
      { phrase: "climate action incentive", weight: 8 },
    ],
  },
  {
    id: "scam",
    matchable: false,
    specificity: 0,
    titleEn: "Message pretending to be CRA",
    titleZh: "冒充 CRA 的信息",
    summaryEn:
      "Some messages copy CRA's name and ask for gift cards, cryptocurrency, or an immediate transfer to a person. CRA has publicly said it does not collect tax that way. This page cannot tell a real letter from a fake one. If a message threatens arrest today unless you pay a gift card, stop and contact the firm before you pay anyone.",
    summaryZh:
      "有些信息借用 CRA 的名义，要求购买礼品卡、支付加密货币，或立刻转账给某个人。CRA 已公开说明不会用这种方式收税。本页无法分辨真信和假信。如果有人威胁你今天不买礼品卡付款就会被捕，请在付钱给任何人之前停下来并联系事务所。",
    checkEn: [
      "A demand for gift cards, cryptocurrency, or a personal transfer",
      "Pressure to pay today or face arrest",
      "Links or phone numbers that the firm has not confirmed",
    ],
    checkZh: [
      "是否索要礼品卡、加密货币或转给个人",
      "是否施压要求今天付款，否则就要逮捕",
      "事务所尚未确认的链接或电话",
    ],
    nextEn: [
      "Do not pay and do not send a SIN.",
      "Contact the firm with the message.",
      "A real letter can still wait while the firm looks at it.",
    ],
    nextZh: [
      "不要付款，也不要发送 SIN。",
      "把这条信息交给事务所。",
      "即使是真信，也可以等事务所看过再处理。",
    ],
    keywords: [
      { phrase: "gift card", weight: 4 },
      { phrase: "bitcoin", weight: 4 },
      { phrase: "cryptocurrency", weight: 4 },
    ],
  },
];
