import type { LoanKind } from "@nyaypatra/core";
import { defineMessages } from "../define";

export type LoanIssue = "documents" | "vehicle" | "credit";

export interface LoanStrings {
  meta: { title: string; description: string };
  kicker: string;
  title: string;
  lead: string;
  privacy: string;
  tabs: { documents: string; credit: string };
  form: {
    lender: string;
    lenderOther: string;
    lenderOtherHint: string;
    loanKind: string;
    loanKinds: Record<LoanKind, string>;
    closedOn: string;
    returned: string;
    lost: string;
    complained: string;
    complainedOn: string;
    resolved: string;
    notYet: string;
    yesOn: string;
    yes: string;
    no: string;
    errorDescription: string;
    errorHint: string;
  };
  result: {
    title: string;
    empty: string;
    dueBy: string;
    onTime: string;
    late: string;
    owed: string;
    owedSoFar: string;
    perDay: string;
    faultNote: string;
    oldRule: string;
    lenderBy: string;
    paidHow: string;
    ombudsmanTitle: string;
    ombudsman: string;
    ombudsmanLater: string;
    notChecked: string;
    source: string;
  };
  letter: {
    title: string;
    name: string;
    loanAccount: string;
    vehicleNumber: string;
    optional: string;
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
  issues: Record<LoanIssue, string>;
  page: {
    kicker: string;
    metaTitle: string;
    metaDescription: string;
    intro: Record<LoanIssue, string>;
    rulesTitle: string;
    rules: Record<LoanIssue, string[]>;
    cta: string;
    otherIssues: string;
    otherBanks: string;
    nodalTitle: string;
    nodalBody: string;
    all: string;
  };
  home: { title: string; body: string; cta: string };
}

export const loanMessages = defineMessages<LoanStrings>(
  {
    meta: {
      title: "Loan closed, papers not back? Your bank may owe you ₹5,000 a day",
      description:
        "Under RBI rules a bank must return your property papers within 30 days of the last EMI, or pay ₹5,000 a day, and fix a credit report error in 30 days, or pay ₹100 a day. See what you are owed and get the letter. Free.",
    },
    kicker: "Loan closed kit",
    title: "Loan closed. Papers still not back?",
    lead: "RBI rules put a price on every day your bank keeps your documents or leaves a wrong entry on your credit report. See the count and send the letter.",
    privacy: "Everything you type stays in this browser. Nothing is sent to us or saved.",
    tabs: { documents: "Documents not returned", credit: "Credit report error" },
    form: {
      lender: "Your bank",
      lenderOther: "Other lender",
      lenderOtherHint: "These counts follow RBI's rules for regular banks. NBFCs and housing finance companies have their own, which we have not checked.",
      loanKind: "Kind of loan",
      loanKinds: { home: "Home loan", property: "Loan against property", vehicle: "Car or bike loan", personal: "Other loan with documents held" },
      closedOn: "Date of the last payment that closed the loan",
      returned: "Have you got the documents back?",
      lost: "Has the bank said the documents are lost or damaged?",
      complained: "Have you asked the bank in writing?",
      complainedOn: "Date you first complained to the bank or the credit bureau",
      resolved: "Has the corrected report been sent to you?",
      notYet: "Not yet",
      yesOn: "Yes, on",
      yes: "Yes",
      no: "No",
      errorDescription: "What is wrong on the report?",
      errorHint: "For example: a loan I closed still shows as overdue.",
    },
    result: {
      title: "What you are owed",
      empty: "Enter the date to see the count.",
      dueBy: "Due by {date}",
      onTime: "Not late yet.",
      late: "{days} days late",
      owed: "{amount} owed",
      owedSoFar: "{amount} owed so far",
      perDay: "It grows by {amount} for every further day.",
      faultNote: "The money is owed when the delay is the bank's fault, which is the usual case. The bank must tell you the reasons for any delay.",
      oldRule: "This rule covers documents due on or after 1 December 2023, so it does not apply to this loan.",
      lenderBy: "The bank had to send the correction to the bureaus by {date}.",
      paidHow: "Paid into your bank account or UPI within 5 working days of the fix. Give them your account details.",
      ombudsmanTitle: "If the bank does not pay",
      ombudsman: "From {from}, file free with the RBI Ombudsman at cms.rbi.org.in. File by {by}. No lawyer needed.",
      ombudsmanLater: "Send the letter first. 30 days after the bank gets it, you can go to the RBI Ombudsman for free.",
      notChecked: "We have checked RBI's text for regular banks only. Other lenders have similar rules of their own; treat these numbers as a guide.",
      source:
        "Based on RBI's 2025 directions for commercial banks: Responsible Business Conduct, paragraphs 354 to 360, and Credit Information Reporting, paragraph 35. Checked on 29 November 2026.",
    },
    letter: {
      title: "Your letter to the bank",
      name: "Your name",
      loanAccount: "Loan account number",
      vehicleNumber: "Vehicle registration number",
      optional: "(optional)",
      subject: "Subject",
      body: "Letter",
      copy: "Copy",
      copied: "Copied",
      openEmail: "Open in email app",
      openGmail: "Open in Gmail",
      openOutlook: "Open in Outlook",
      mailNote: "[The full letter has been copied. Paste it here in place of this line before sending.]",
    },
    disclaimer: "This tool applies RBI's published rules to the dates you enter. It is not a lawyer and not the bank.",
    issues: { documents: "property papers not returned", vehicle: "vehicle NOC not given", credit: "credit report error not fixed" },
    page: {
      kicker: "Loan closed",
      metaTitle: "{bank} {issue}: what RBI says you are owed",
      metaDescription:
        "{bank} {issue} after you closed the loan? RBI rules set a deadline and a daily penalty. See what {bank} owes you and get the letter. Free.",
      intro: {
        documents: "Paid off your {bank} home loan or loan against property and still waiting for the papers? RBI gives the bank 30 days, then ₹5,000 for every day of delay.",
        vehicle: "Closed your {bank} car or bike loan and no NOC yet? The bank must hand over the release papers within 30 days, then pay ₹5,000 for every day of delay.",
        credit: "A wrong entry from {bank} on your credit report? Once you complain, it must be fixed in 30 days, then you are owed ₹100 for every day of delay.",
      },
      rulesTitle: "What the rules say",
      rules: {
        documents: [
          "All original property documents must be returned, and the charge removed, within 30 days of full repayment.",
          "You can choose to collect them from the branch that ran the loan or another office that holds them.",
          "For each day of delay caused by the bank, it pays ₹5,000.",
          "If the documents are lost, the bank gets 30 more days, must help get certified copies and pays the cost.",
        ],
        vehicle: [
          "The bank must release your documents and remove the hypothecation within 30 days of full repayment.",
          "For each day of delay caused by the bank, it pays ₹5,000.",
          "With the NOC and Form 35 you can remove the bank's name from the registration certificate at the RTO.",
        ],
        credit: [
          "A complaint about your credit report must be resolved within 30 calendar days of filing with the bank or the bureau.",
          "The bank has 21 of those days to send the correction to the bureaus.",
          "For each day after 30, you are owed ₹100, paid within 5 working days of the fix.",
          "If they wrongly refuse, you can go to the RBI Ombudsman for free.",
        ],
      },
      cta: "Count what I am owed",
      otherIssues: "Other loan problems at {bank}",
      otherBanks: "The same problem at other banks",
      nodalTitle: "Write to {bank}'s nodal officer",
      nodalBody: "If the branch or helpline does not fix it, send your letter to the bank's nodal officer at the address below, taken from the bank's own website.",
      all: "All banks",
    },
    home: {
      title: "Closed a loan and still waiting for papers?",
      body: "RBI rules make your bank pay ₹5,000 for each day it keeps your documents past 30 days. See what you are owed.",
      cta: "Open the loan closed kit",
    },
  },
  {
    meta: {
      title: "लोन बंद, पर कागज़ नहीं मिले? बैंक पर रोज़ ₹5,000 बकाया हो सकता है",
      description:
        "RBI नियमों के तहत बैंक को आख़िरी EMI के 30 दिनों में प्रॉपर्टी के कागज़ लौटाने होते हैं, वरना रोज़ ₹5,000, और क्रेडिट रिपोर्ट की ग़लती 30 दिनों में सुधारनी होती है, वरना रोज़ ₹100। देखें आपका कितना बकाया है और पत्र पाएँ। मुफ़्त।",
    },
    kicker: "लोन बंद किट",
    title: "लोन बंद हो गया। कागज़ अब भी नहीं मिले?",
    lead: "बैंक जितने दिन आपके दस्तावेज़ रखता है या क्रेडिट रिपोर्ट में ग़लत एंट्री छोड़ता है, RBI के नियम हर दिन की क़ीमत तय करते हैं। गिनती देखें और पत्र भेजें।",
    privacy: "आप जो भी लिखते हैं, वह इसी ब्राउज़र में रहता है। हमें कुछ नहीं भेजा जाता, कुछ सेव नहीं होता।",
    tabs: { documents: "दस्तावेज़ नहीं मिले", credit: "क्रेडिट रिपोर्ट में ग़लती" },
    form: {
      lender: "आपका बैंक",
      lenderOther: "कोई और लेंडर",
      lenderOtherHint: "ये गिनतियाँ सामान्य बैंकों के RBI नियमों पर हैं। NBFC और हाउसिंग फ़ाइनेंस कंपनियों के अपने नियम हैं, जिन्हें हमने नहीं जाँचा।",
      loanKind: "लोन का प्रकार",
      loanKinds: { home: "होम लोन", property: "प्रॉपर्टी पर लोन", vehicle: "कार या बाइक लोन", personal: "दस्तावेज़ रखकर दिया गया दूसरा लोन" },
      closedOn: "लोन बंद करने वाले आख़िरी भुगतान की तारीख़",
      returned: "क्या दस्तावेज़ वापस मिल गए?",
      lost: "क्या बैंक ने कहा है कि दस्तावेज़ खो गए या ख़राब हो गए?",
      complained: "क्या आपने बैंक से लिखित में माँगा है?",
      complainedOn: "बैंक या क्रेडिट ब्यूरो से पहली शिकायत की तारीख़",
      resolved: "क्या सुधरी हुई रिपोर्ट आपको भेज दी गई है?",
      notYet: "अभी नहीं",
      yesOn: "हाँ, इस तारीख़ को",
      yes: "हाँ",
      no: "नहीं",
      errorDescription: "रिपोर्ट में क्या ग़लत है?",
      errorHint: "जैसे: मेरा बंद हो चुका लोन अब भी बकाया दिख रहा है।",
    },
    result: {
      title: "आपका कितना बकाया है",
      empty: "गिनती देखने के लिए तारीख़ भरें।",
      dueBy: "{date} तक देय",
      onTime: "अभी देरी नहीं हुई।",
      late: "{days} दिन की देरी",
      owed: "{amount} बकाया",
      owedSoFar: "अब तक {amount} बकाया",
      perDay: "आगे के हर दिन के लिए इसमें {amount} जुड़ते हैं।",
      faultNote: "यह पैसा तब बकाया है जब देरी बैंक की वजह से हो, जो आम तौर पर होता है। बैंक को देरी की वजह बतानी होगी।",
      oldRule: "यह नियम 1 दिसंबर 2023 या उसके बाद देय दस्तावेज़ों पर लागू है, इसलिए इस लोन पर लागू नहीं।",
      lenderBy: "बैंक को {date} तक ब्यूरो को सुधार भेजना था।",
      paidHow: "सुधार के 5 कार्य-दिवसों में आपके बैंक खाते या UPI में जमा होगा। उन्हें अपने खाते की जानकारी दें।",
      ombudsmanTitle: "अगर बैंक भुगतान न करे",
      ombudsman: "{from} से cms.rbi.org.in पर RBI लोकपाल के पास मुफ़्त शिकायत करें। {by} तक करें। वकील की ज़रूरत नहीं।",
      ombudsmanLater: "पहले पत्र भेजें। बैंक को मिलने के 30 दिन बाद आप मुफ़्त में RBI लोकपाल के पास जा सकते हैं।",
      notChecked: "हमने सिर्फ़ सामान्य बैंकों का RBI पाठ जाँचा है। दूसरे लेंडरों के अपने मिलते-जुलते नियम हैं; इन संख्याओं को अनुमान मानें।",
      source:
        "वाणिज्यिक बैंकों के लिए RBI के 2025 के निर्देशों पर आधारित: ज़िम्मेदार व्यावसायिक आचरण, अनुच्छेद 354 से 360, और क्रेडिट सूचना रिपोर्टिंग, अनुच्छेद 35। 29 नवंबर 2026 को जाँचा गया।",
    },
    letter: {
      title: "बैंक को आपका पत्र",
      name: "आपका नाम",
      loanAccount: "लोन खाता संख्या",
      vehicleNumber: "वाहन रजिस्ट्रेशन नंबर",
      optional: "(वैकल्पिक)",
      subject: "विषय",
      body: "पत्र",
      copy: "कॉपी करें",
      copied: "कॉपी हो गया",
      openEmail: "ईमेल ऐप में खोलें",
      openGmail: "Gmail में खोलें",
      openOutlook: "Outlook में खोलें",
      mailNote: "[पूरा पत्र कॉपी हो गया है। भेजने से पहले इस लाइन की जगह यहाँ पेस्ट करें।]",
    },
    disclaimer: "यह टूल आपकी भरी तारीख़ों पर RBI के प्रकाशित नियम लागू करता है। यह वकील या बैंक नहीं है।",
    issues: { documents: "प्रॉपर्टी के कागज़ नहीं मिले", vehicle: "वाहन की NOC नहीं मिली", credit: "क्रेडिट रिपोर्ट की ग़लती नहीं सुधरी" },
    page: {
      kicker: "लोन बंद",
      metaTitle: "{bank}: {issue}, RBI के अनुसार आपका बकाया",
      metaDescription:
        "लोन बंद करने के बाद {bank} से {issue}? RBI नियम समय-सीमा और रोज़ का जुर्माना तय करते हैं। देखें {bank} पर आपका कितना बकाया है और पत्र पाएँ। मुफ़्त।",
      intro: {
        documents: "{bank} का होम लोन या प्रॉपर्टी लोन चुका दिया और कागज़ों का इंतज़ार है? RBI बैंक को 30 दिन देता है, फिर देरी के हर दिन ₹5,000।",
        vehicle: "{bank} का कार या बाइक लोन बंद किया और NOC नहीं मिली? बैंक को 30 दिनों में रिलीज़ के कागज़ देने होंगे, फिर देरी के हर दिन ₹5,000।",
        credit: "आपकी क्रेडिट रिपोर्ट में {bank} की ग़लत एंट्री? शिकायत के बाद इसे 30 दिनों में सुधारना होगा, फिर देरी के हर दिन ₹100।",
      },
      rulesTitle: "नियम क्या कहते हैं",
      rules: {
        documents: [
          "पूरा भुगतान होने के 30 दिनों में सभी मूल प्रॉपर्टी दस्तावेज़ लौटाने और चार्ज हटाने होंगे।",
          "आप उन्हें लोन वाली शाखा या दस्तावेज़ रखने वाले किसी और दफ़्तर से लेना चुन सकते हैं।",
          "बैंक की वजह से हुई देरी के हर दिन के लिए बैंक ₹5,000 देगा।",
          "दस्तावेज़ खो जाएँ तो बैंक को 30 दिन और मिलते हैं, उसे प्रमाणित प्रतियाँ दिलाने में मदद करनी होगी और ख़र्च उठाना होगा।",
        ],
        vehicle: [
          "पूरा भुगतान होने के 30 दिनों में बैंक को आपके दस्तावेज़ लौटाने और हाइपोथिकेशन हटाना होगा।",
          "बैंक की वजह से हुई देरी के हर दिन के लिए बैंक ₹5,000 देगा।",
          "NOC और फ़ॉर्म 35 से आप RTO में रजिस्ट्रेशन सर्टिफ़िकेट से बैंक का नाम हटवा सकते हैं।",
        ],
        credit: [
          "बैंक या ब्यूरो के पास शिकायत दर्ज होने के 30 कैलेंडर दिनों में क्रेडिट रिपोर्ट की शिकायत सुलझानी होगी।",
          "इनमें से 21 दिन बैंक के पास ब्यूरो को सुधार भेजने के लिए हैं।",
          "30 दिन के बाद हर दिन के लिए आपको ₹100 मिलेंगे, जो सुधार के 5 कार्य-दिवसों में जमा होंगे।",
          "ग़लत तरीक़े से मना करें तो आप मुफ़्त में RBI लोकपाल के पास जा सकते हैं।",
        ],
      },
      cta: "मेरा बकाया गिनें",
      otherIssues: "{bank} में लोन की दूसरी समस्याएँ",
      otherBanks: "दूसरे बैंकों में यही समस्या",
      nodalTitle: "{bank} के नोडल अधिकारी को लिखें",
      nodalBody: "शाखा या हेल्पलाइन से हल न निकले तो अपना पत्र नीचे दिए पते पर बैंक के नोडल अधिकारी को भेजें। यह पता बैंक की अपनी वेबसाइट से लिया गया है।",
      all: "सभी बैंक",
    },
    home: {
      title: "लोन बंद किया और कागज़ों का इंतज़ार है?",
      body: "RBI नियमों के तहत 30 दिन से ज़्यादा दस्तावेज़ रखने पर बैंक को हर दिन ₹5,000 देने होते हैं। देखें आपका कितना बकाया है।",
      cta: "लोन बंद किट खोलें",
    },
  }
);
