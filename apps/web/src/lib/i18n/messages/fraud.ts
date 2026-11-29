import type { AccountKind, BankKind, FraudInstrument, Outcome, SmallValueBlock } from "@nyaypatra/core";
import { defineMessages } from "../define";

export interface FraudStrings {
  meta: { title: string; description: string };
  kicker: string;
  title: string;
  lead: string;
  privacy: string;
  firstHour: { title: string; items: string[]; share: string; shareText: string };
  form: {
    title: string;
    bank: string;
    bankOther: string;
    bankKind: string;
    bankKinds: Record<BankKind, string>;
    instrument: string;
    instruments: Record<FraudInstrument, string>;
    occurredOn: string;
    occurredHint: string;
    reportedBank: string;
    reportedCyber: string;
    notYet: string;
    done: string;
    cause: string;
    causeHint: string;
    causes: { shared: string; not_shared: string };
    amount: string;
    recovered: string;
    optional: string;
    accountKind: string;
    accountKinds: Record<AccountKind, string>;
    claimedBefore: string;
    yes: string;
    no: string;
  };
  result: {
    title: string;
    empty: string;
    regime: { "2017": string; "2027": string };
    reportBy: string;
    daysLeft: string;
    lastDay: string;
    missed: string;
    reportedInTime: string;
    reportedLate: string;
    outcome: Record<Outcome["kind"], string>;
    smallValueTitle: string;
    smallValueYes: string;
    smallValueNo: string;
    blocks: Record<SmallValueBlock, string>;
    bankTitle: string;
    shadowCredit: string;
    resolve: string;
    ombudsmanTitle: string;
    ombudsman: string;
    coverage: { similar_rules_not_checked: string; not_covered: string };
    source: string;
  };
  letter: {
    title: string;
    intro: string;
    name: string;
    last4: string;
    txnRef: string;
    cyberRef: string;
    bankRef: string;
    subject: string;
    body: string;
    copy: string;
    copied: string;
    openEmail: string;
    openGmail: string;
    openOutlook: string;
    mailNote: string;
  };
  disclaimer: string;
  types: Record<Exclude<FraudInstrument, "wallet">, string>;
  page: {
    kicker: string;
    metaTitle: string;
    metaDescription: string;
    intro: string;
    rulesTitle: string;
    rules: string[];
    cta: string;
    otherTypes: string;
    otherBanks: string;
    allBanks: string;
    nodalTitle: string;
    nodalBody: string;
  };
  hub: { title: string; intro: string };
  home: { title: string; body: string; cta: string };
}

export const fraudMessages = defineMessages<FraudStrings>(
  {
    meta: {
      title: "Bank fraud clock: get your money back under RBI rules",
      description:
        "Money taken by UPI, card or net banking fraud? See your RBI reporting deadline, what the bank owes you, and get a dated complaint to send. Free, no signup.",
    },
    kicker: "Fraud clock",
    title: "Money taken by fraud? The clock is running.",
    lead: "RBI rules decide whether your bank must return the money, and most of it depends on how fast you report. Enter the dates and see exactly where you stand.",
    privacy: "Everything you type stays in this browser. Nothing is sent to us or saved.",
    firstHour: {
      title: "Do these now",
      items: [
        "Call 1930, or report at cybercrime.gov.in. Note the acknowledgement number.",
        "Tell your bank through its official app or helpline, or reply to the alert SMS. Ask for a complaint number.",
        "Block the card, UPI or net banking from the bank's app.",
        "Take screenshots: the alert SMS, the transaction, and the chat or call log of the scam.",
        "Do not share any more OTPs. No bank or police officer needs one.",
      ],
      share: "Share these steps on WhatsApp",
      shareText: "Lost money to UPI, card or net banking fraud? Report within 5 days. Steps and your deadline: {url}",
    },
    form: {
      title: "What happened",
      bank: "Your bank",
      bankOther: "Other bank",
      bankKind: "What kind of bank or app is it?",
      bankKinds: {
        commercial: "A regular bank (SBI, HDFC and so on)",
        small_or_payments: "Small finance or payments bank",
        rrb_or_cooperative: "Gramin or co-operative bank",
        nbfc_or_wallet: "Wallet or loan company",
      },
      instrument: "How was the money taken?",
      instruments: { upi: "UPI", debit_card: "Debit card", credit_card: "Credit card", netbanking: "Net banking", wallet: "Wallet" },
      occurredOn: "Date the money was taken",
      occurredHint: "The date on the debit alert.",
      reportedBank: "Have you told your bank?",
      reportedCyber: "Have you reported it on 1930 or cybercrime.gov.in?",
      notYet: "Not yet",
      done: "Yes, on",
      cause: "Did you share an OTP, PIN or password, or install an app someone asked you to?",
      causeHint: "Be honest: the rules are different, and the bank will check.",
      causes: { shared: "Yes", not_shared: "No" },
      amount: "Amount taken",
      recovered: "Amount already returned",
      optional: "(optional)",
      accountKind: "Account type",
      accountKinds: {
        basic_savings: "Basic savings (zero balance)",
        savings: "Savings",
        credit_card_up_to_5_lakh: "Credit card, limit up to ₹5 lakh",
        credit_card_above_5_lakh: "Credit card, limit above ₹5 lakh",
        current_up_to_25_lakh: "Current or overdraft, up to ₹25 lakh",
        current_above_25_lakh: "Current or overdraft, above ₹25 lakh",
      },
      claimedBefore: "Have you ever been paid under RBI's small-value fraud compensation before?",
      yes: "Yes",
      no: "No",
    },
    result: {
      title: "Where you stand",
      empty: "Enter the date and amount to see your deadline.",
      regime: {
        "2027": "RBI's 2026 directions apply (frauds from 1 January 2027).",
        "2017": "RBI's 2017 circular applies (frauds before 1 January 2027).",
      },
      reportBy: "Report to your bank by {date}",
      daysLeft: "{days} days left",
      lastDay: "Today is the last day",
      missed: "The {date} deadline has passed",
      reportedInTime: "You reported in time.",
      reportedLate: "You reported after the deadline.",
      outcome: {
        zero_liability: "You owe nothing. The bank must return the full amount, and it has to prove otherwise if it disagrees.",
        capped: "Your share is at most {cap}. The bank must return the rest.",
        bank_policy: "You reported late, so the bank's own policy decides your share. Still report: losses after you report are the bank's.",
        customer_until_reported:
          "Because a code or password was shared, the loss before you reported is yours under the rules, except what the compensation below covers. Anything taken after you report is the bank's.",
      },
      smallValueTitle: "Small-value fraud compensation",
      smallValueYes: "You may be paid up to {amount}. The bank gives you the form after checking your complaint, then pays within 5 days of receiving it.",
      smallValueNo: "Not available here:",
      blocks: {
        not_new_rules: "it covers frauds from 1 January 2027 only",
        scheme_ended: "it covers frauds up to 31 December 2027 only",
        not_shared: "it is for cases where a code was shared; yours is covered in full above",
        loss_too_big: "it covers losses up to ₹50,000",
        not_reported_in_time: "you must report to both the bank and 1930 or cybercrime.gov.in within 5 days",
        claimed_before: "it pays once in a lifetime",
      },
      bankTitle: "Dates your bank must meet",
      shadowCredit: "Put the money back provisionally by {date}",
      resolve: "Resolve your complaint by {date}",
      ombudsmanTitle: "If the bank does not fix it",
      ombudsman:
        "From {from}, if the bank has not replied or you are unhappy with the reply, file free with the RBI Ombudsman at cms.rbi.org.in. File by {by}. No lawyer needed.",
      coverage: {
        similar_rules_not_checked: "RBI issued matching rules for this kind of bank, but we have only checked the text for regular banks. Treat these dates as a close guide.",
        not_covered: "These RBI rules are for banks. Wallets and loan companies have their own rules, so these dates may not apply.",
      },
      source: "Based on RBI's 2017 circular (RBI/2017-18/15), its 2026 directions (RBI/2026-27/167) and the RBI Ombudsman Scheme 2026, checked on 29 November 2026.",
    },
    letter: {
      title: "Your complaint to the bank",
      intro: "Add these to the letter. Only the last 4 digits of your account go in.",
      name: "Your name",
      last4: "Last 4 digits of the account or card",
      txnRef: "Transaction reference",
      cyberRef: "1930 or cybercrime.gov.in acknowledgement number",
      bankRef: "Bank complaint number",
      subject: "Subject",
      body: "Letter",
      copy: "Copy",
      copied: "Copied",
      openEmail: "Open in email app",
      openGmail: "Open in Gmail",
      openOutlook: "Open in Outlook",
      mailNote: "[The full letter has been copied. Paste it here in place of this line before sending.]",
    },
    disclaimer:
      "This tool applies RBI's published rules to the dates you enter. It is not a lawyer, not the bank and not the police. Public holidays are not counted in working days.",
    types: { upi: "UPI fraud", debit_card: "Debit card fraud", credit_card: "Credit card fraud", netbanking: "Net banking fraud" },
    page: {
      kicker: "Bank fraud",
      metaTitle: "{bank} {type}: how to get your money back",
      metaDescription:
        "{type} on your {bank} account? Report within 5 days under RBI rules. See your deadline, what {bank} owes you, and get a dated complaint. Free.",
      intro:
        "If money left your {bank} account through {type} you did not make, RBI rules decide whether {bank} must return it. Most of it depends on how fast you report.",
      rulesTitle: "What the rules say",
      rules: [
        "For frauds from 1 January 2027: if you did not share any code and report within 5 calendar days, you owe nothing and the bank must reverse it.",
        "For frauds before that: report within 3 working days for zero liability; within 7, your share is capped.",
        "If the bank was at fault, you owe nothing however late you report.",
        "The bank must prove you were at fault, not the other way round.",
        "The bank must resolve the complaint within 45 days (90 under the old rules). Then you can go to the RBI Ombudsman for free.",
      ],
      cta: "Check my deadline",
      otherTypes: "Other kinds of fraud at {bank}",
      otherBanks: "{type} at other banks",
      allBanks: "All banks",
      nodalTitle: "Write to {bank}'s nodal officer",
      nodalBody: "If the branch or helpline does not fix it, send your letter to the bank's nodal officer at the address below, taken from the bank's own website.",
    },
    hub: {
      title: "Bank fraud: pick your bank",
      intro: "Each page explains the RBI rules for that kind of fraud and opens the clock with your bank chosen.",
    },
    home: {
      title: "Lost money to UPI, card or net banking fraud?",
      body: "Under RBI rules you may owe nothing if you report fast. See your deadline and get the letter to your bank.",
      cta: "Open the fraud clock",
    },
  },
  {
    meta: {
      title: "बैंक धोखाधड़ी घड़ी: RBI नियमों से अपना पैसा वापस पाएँ",
      description:
        "UPI, कार्ड या नेट बैंकिंग धोखाधड़ी में पैसा गया? RBI की आख़िरी तारीख़ देखें, बैंक पर क्या बकाया है, और भेजने लायक तारीख़ वाली शिकायत पाएँ। मुफ़्त, साइनअप नहीं।",
    },
    kicker: "धोखाधड़ी घड़ी",
    title: "धोखाधड़ी में पैसा गया? घड़ी चल रही है।",
    lead: "बैंक को पैसा लौटाना होगा या नहीं, यह RBI के नियम तय करते हैं, और ज़्यादातर इस पर निर्भर है कि आपने कितनी जल्दी बताया। तारीख़ें भरें और अपनी स्थिति देखें।",
    privacy: "आप जो भी लिखते हैं, वह इसी ब्राउज़र में रहता है। हमें कुछ नहीं भेजा जाता, कुछ सेव नहीं होता।",
    firstHour: {
      title: "अभी ये करें",
      items: [
        "1930 पर कॉल करें, या cybercrime.gov.in पर शिकायत करें। पावती संख्या लिख लें।",
        "बैंक के आधिकारिक ऐप या हेल्पलाइन से बैंक को बताएँ, या अलर्ट SMS का जवाब दें। शिकायत संख्या माँगें।",
        "बैंक के ऐप से कार्ड, UPI या नेट बैंकिंग ब्लॉक करें।",
        "स्क्रीनशॉट लें: अलर्ट SMS, लेन-देन, और ठगी की चैट या कॉल लॉग।",
        "अब कोई OTP न बताएँ। किसी बैंक या पुलिस अधिकारी को इसकी ज़रूरत नहीं होती।",
      ],
      share: "ये कदम WhatsApp पर भेजें",
      shareText: "UPI, कार्ड या नेट बैंकिंग धोखाधड़ी में पैसा गया? 5 दिन में बताएँ। कदम और आपकी आख़िरी तारीख़: {url}",
    },
    form: {
      title: "क्या हुआ",
      bank: "आपका बैंक",
      bankOther: "कोई और बैंक",
      bankKind: "यह किस तरह का बैंक या ऐप है?",
      bankKinds: {
        commercial: "सामान्य बैंक (SBI, HDFC आदि)",
        small_or_payments: "स्मॉल फ़ाइनेंस या पेमेंट्स बैंक",
        rrb_or_cooperative: "ग्रामीण या सहकारी बैंक",
        nbfc_or_wallet: "वॉलेट या लोन कंपनी",
      },
      instrument: "पैसा कैसे निकला?",
      instruments: { upi: "UPI भुगतान", debit_card: "डेबिट कार्ड", credit_card: "क्रेडिट कार्ड", netbanking: "नेट बैंकिंग", wallet: "वॉलेट" },
      occurredOn: "पैसा कटने की तारीख़",
      occurredHint: "डेबिट अलर्ट पर लिखी तारीख़।",
      reportedBank: "क्या आपने बैंक को बताया है?",
      reportedCyber: "क्या आपने 1930 या cybercrime.gov.in पर शिकायत की है?",
      notYet: "अभी नहीं",
      done: "हाँ, इस तारीख़ को",
      cause: "क्या आपने OTP, PIN या पासवर्ड बताया, या किसी के कहने पर कोई ऐप इंस्टॉल किया?",
      causeHint: "सच बताएँ: नियम अलग हैं, और बैंक जाँच करेगा।",
      causes: { shared: "हाँ", not_shared: "नहीं" },
      amount: "निकाली गई राशि",
      recovered: "जो राशि वापस मिल चुकी है",
      optional: "(वैकल्पिक)",
      accountKind: "खाते का प्रकार",
      accountKinds: {
        basic_savings: "बेसिक बचत (ज़ीरो बैलेंस)",
        savings: "बचत खाता",
        credit_card_up_to_5_lakh: "क्रेडिट कार्ड, सीमा ₹5 लाख तक",
        credit_card_above_5_lakh: "क्रेडिट कार्ड, सीमा ₹5 लाख से ऊपर",
        current_up_to_25_lakh: "चालू या ओवरड्राफ़्ट, ₹25 लाख तक",
        current_above_25_lakh: "चालू या ओवरड्राफ़्ट, ₹25 लाख से ऊपर",
      },
      claimedBefore: "क्या आपको पहले कभी RBI की छोटी राशि वाली धोखाधड़ी मुआवज़ा योजना से पैसा मिला है?",
      yes: "हाँ",
      no: "नहीं",
    },
    result: {
      title: "आपकी स्थिति",
      empty: "अपनी आख़िरी तारीख़ देखने के लिए तारीख़ और राशि भरें।",
      regime: {
        "2027": "RBI के 2026 के निर्देश लागू हैं (1 जनवरी 2027 से हुई धोखाधड़ी)।",
        "2017": "RBI का 2017 का परिपत्र लागू है (1 जनवरी 2027 से पहले की धोखाधड़ी)।",
      },
      reportBy: "{date} तक बैंक को बताएँ",
      daysLeft: "{days} दिन बाकी",
      lastDay: "आज आख़िरी दिन है",
      missed: "{date} की आख़िरी तारीख़ निकल चुकी है",
      reportedInTime: "आपने समय पर बताया।",
      reportedLate: "आपने आख़िरी तारीख़ के बाद बताया।",
      outcome: {
        zero_liability: "आप पर कोई देनदारी नहीं। बैंक को पूरी राशि लौटानी होगी, और असहमत हो तो उसे साबित करना होगा।",
        capped: "आपका हिस्सा ज़्यादा से ज़्यादा {cap} है। बाकी बैंक को लौटाना होगा।",
        bank_policy: "आपने देर से बताया, इसलिए आपका हिस्सा बैंक की अपनी नीति तय करेगी। फिर भी बताएँ: बताने के बाद का नुक़सान बैंक का है।",
        customer_until_reported:
          "कोड या पासवर्ड बताया गया था, इसलिए नियमों के अनुसार बताने से पहले का नुक़सान आपका है, सिवाय उसके जो नीचे का मुआवज़ा देता है। बताने के बाद जो भी निकले, वह बैंक का नुक़सान है।",
      },
      smallValueTitle: "छोटी राशि वाली धोखाधड़ी का मुआवज़ा",
      smallValueYes: "आपको {amount} तक मिल सकते हैं। बैंक शिकायत जाँचने के बाद फ़ॉर्म देगा, और फ़ॉर्म मिलने के 5 दिन में भुगतान करेगा।",
      smallValueNo: "यहाँ लागू नहीं:",
      blocks: {
        not_new_rules: "यह सिर्फ़ 1 जनवरी 2027 से हुई धोखाधड़ी पर है",
        scheme_ended: "यह सिर्फ़ 31 दिसंबर 2027 तक की धोखाधड़ी पर है",
        not_shared: "यह उन मामलों के लिए है जिनमें कोड बताया गया; आपका मामला ऊपर पूरी तरह कवर है",
        loss_too_big: "यह ₹50,000 तक के नुक़सान पर है",
        not_reported_in_time: "5 दिन के भीतर बैंक और 1930 या cybercrime.gov.in, दोनों को बताना ज़रूरी है",
        claimed_before: "यह जीवन में एक बार ही मिलता है",
      },
      bankTitle: "ये तारीख़ें बैंक को निभानी होंगी",
      shadowCredit: "{date} तक राशि अस्थायी रूप से वापस जमा करे",
      resolve: "{date} तक शिकायत सुलझाए",
      ombudsmanTitle: "अगर बैंक हल न करे",
      ombudsman:
        "{from} से, अगर बैंक ने जवाब नहीं दिया या आप जवाब से असंतुष्ट हैं, तो cms.rbi.org.in पर RBI लोकपाल के पास मुफ़्त शिकायत करें। {by} तक करें। वकील की ज़रूरत नहीं।",
      coverage: {
        similar_rules_not_checked: "RBI ने इस तरह के बैंक के लिए मिलते-जुलते नियम जारी किए हैं, पर हमने सिर्फ़ सामान्य बैंकों का पाठ जाँचा है। इन तारीख़ों को क़रीबी अनुमान मानें।",
        not_covered: "ये RBI नियम बैंकों के लिए हैं। वॉलेट और लोन कंपनियों के नियम अलग हैं, इसलिए ये तारीख़ें शायद लागू न हों।",
      },
      source: "RBI के 2017 के परिपत्र (RBI/2017-18/15), 2026 के निर्देश (RBI/2026-27/167) और RBI लोकपाल योजना 2026 पर आधारित, 29 नवंबर 2026 को जाँचा गया।",
    },
    letter: {
      title: "बैंक को आपकी शिकायत",
      intro: "ये पत्र में जोड़ें। खाते के सिर्फ़ आख़िरी 4 अंक पत्र में जाते हैं।",
      name: "आपका नाम",
      last4: "खाते या कार्ड के आख़िरी 4 अंक",
      txnRef: "लेन-देन संदर्भ संख्या",
      cyberRef: "1930 या cybercrime.gov.in की पावती संख्या",
      bankRef: "बैंक की शिकायत संख्या",
      subject: "विषय",
      body: "पत्र",
      copy: "कॉपी करें",
      copied: "कॉपी हो गया",
      openEmail: "ईमेल ऐप में खोलें",
      openGmail: "Gmail में खोलें",
      openOutlook: "Outlook में खोलें",
      mailNote: "[पूरा पत्र कॉपी हो गया है। भेजने से पहले इस लाइन की जगह यहाँ पेस्ट करें।]",
    },
    disclaimer:
      "यह टूल आपकी भरी तारीख़ों पर RBI के प्रकाशित नियम लागू करता है। यह वकील, बैंक या पुलिस नहीं है। कार्य-दिवसों में सार्वजनिक छुट्टियाँ नहीं गिनी गई हैं।",
    types: { upi: "UPI धोखाधड़ी", debit_card: "डेबिट कार्ड धोखाधड़ी", credit_card: "क्रेडिट कार्ड धोखाधड़ी", netbanking: "नेट बैंकिंग धोखाधड़ी" },
    page: {
      kicker: "बैंक धोखाधड़ी",
      metaTitle: "{bank} {type}: पैसा वापस कैसे पाएँ",
      metaDescription:
        "{bank} खाते में {type}? RBI नियमों के तहत 5 दिन में बताएँ। अपनी आख़िरी तारीख़ देखें, {bank} पर क्या बकाया है, और तारीख़ वाली शिकायत पाएँ। मुफ़्त।",
      intro:
        "अगर आपके {bank} खाते से {type} के ज़रिए ऐसा पैसा गया जो आपने नहीं भेजा, तो {bank} को लौटाना होगा या नहीं, यह RBI के नियम तय करते हैं। ज़्यादातर इस पर निर्भर है कि आपने कितनी जल्दी बताया।",
      rulesTitle: "नियम क्या कहते हैं",
      rules: [
        "1 जनवरी 2027 से हुई धोखाधड़ी में: अगर आपने कोई कोड नहीं बताया और 5 कैलेंडर दिनों में सूचना दी, तो आप पर कोई देनदारी नहीं और बैंक को राशि लौटानी होगी।",
        "उससे पहले की धोखाधड़ी में: शून्य देनदारी के लिए 3 कार्य-दिवसों में बताएँ; 7 दिनों में बताने पर आपका हिस्सा सीमित है।",
        "अगर गलती बैंक की थी, तो कितनी भी देर से बताएँ, आप पर कोई देनदारी नहीं।",
        "आपकी गलती साबित करने का भार बैंक पर है, आप पर नहीं।",
        "बैंक को 45 दिन में (पुराने नियमों में 90 दिन) शिकायत सुलझानी होगी। उसके बाद आप मुफ़्त में RBI लोकपाल के पास जा सकते हैं।",
      ],
      cta: "मेरी आख़िरी तारीख़ देखें",
      otherTypes: "{bank} में दूसरी तरह की धोखाधड़ी",
      otherBanks: "दूसरे बैंकों में {type}",
      allBanks: "सभी बैंक",
      nodalTitle: "{bank} के नोडल अधिकारी को लिखें",
      nodalBody: "शाखा या हेल्पलाइन से हल न निकले तो अपना पत्र नीचे दिए पते पर बैंक के नोडल अधिकारी को भेजें। यह पता बैंक की अपनी वेबसाइट से लिया गया है।",
    },
    hub: {
      title: "बैंक धोखाधड़ी: अपना बैंक चुनें",
      intro: "हर पेज उस तरह की धोखाधड़ी के RBI नियम बताता है और आपके बैंक के साथ घड़ी खोलता है।",
    },
    home: {
      title: "UPI, कार्ड या नेट बैंकिंग धोखाधड़ी में पैसा गया?",
      body: "RBI नियमों के तहत जल्दी बताने पर आप पर शायद कोई देनदारी न हो। अपनी आख़िरी तारीख़ देखें और बैंक के लिए पत्र पाएँ।",
      cta: "धोखाधड़ी घड़ी खोलें",
    },
  }
);
