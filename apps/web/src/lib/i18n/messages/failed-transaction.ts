import { defineMessages } from "../define";

export interface FailedStrings {
  meta: { title: string; description: string };
  kicker: string;
  home: { title: string; body: string; cta: string };
  title: string;
  lead: string;
  privacy: string;
  form: {
    channel: string;
    channels: { upi_not_credited: string; upi_merchant: string; imps: string; card_to_card: string; card_pos: string; card_online: string; atm: string };
    bank: string;
    bankOther: string;
    amount: string;
    reference: string;
    name: string;
    transactionOn: string;
    reversed: string;
    reversedOn: string;
    yes: string;
    no: string;
  };
  result: {
    title: string;
    empty: string;
    due: string;
    late: string;
    onTime: string;
    owed: string;
    perDay: string;
    sendTo: string;
    letter: string;
    copy: string;
    copied: string;
    source: string;
    notAdvice: string;
  };
}

export const failedMessages = defineMessages<FailedStrings>(
  {
    meta: {
      title: "UPI or card payment failed but money was debited: how many days the bank has",
      description: "Find the date your bank had to return the money and the ₹100 a day it owes if it is late, from RBI's rules. Get a dated letter. Free, no signup.",
    },
    kicker: "Failed payment",
    home: {
      title: "Money debited but the payment failed?",
      body: "See the day the bank had to return it, the ₹100 a day owed for every day late, and a letter.",
      cta: "Check my failed payment",
    },
    title: "Money debited, payment failed",
    lead: "RBI sets a deadline for the bank to return the money, and ₹100 for every day it is late, paid without you asking. Enter the date and see where you stand.",
    privacy: "Everything you type stays in your browser. Nothing is sent to us.",
    form: {
      channel: "What kind of payment was it?",
      channels: {
        upi_not_credited: "UPI: my money was debited, the other person did not get it",
        upi_merchant: "UPI: paid a shop or app, debited, but no confirmation",
        imps: "IMPS: debited, the other person did not get it",
        card_to_card: "Card to card transfer: debited, not credited",
        card_pos: "Card at a shop: debited, no confirmation at the shop",
        card_online: "Card online: debited, no confirmation from the website",
        atm: "ATM: debited, cash not given",
      },
      bank: "Your bank",
      bankOther: "Another bank",
      amount: "Amount (₹)",
      reference: "UTR or reference number",
      name: "Your name",
      transactionOn: "Date of the payment",
      reversed: "Has the money come back?",
      reversedOn: "Date it came back",
      yes: "Yes",
      no: "Not yet",
    },
    result: {
      title: "What RBI's rules say",
      empty: "Pick the payment type and the date and the deadline appears here.",
      due: "The bank had to return the money by {date}.",
      late: "That is {days} days late.",
      onTime: "It is not late yet.",
      owed: "Compensation owed so far: {amount}",
      perDay: "₹100 for each day after the deadline, credited without you having to ask.",
      sendTo: "Send the letter to the bank's Nodal Officer: {email}",
      letter: "Your letter to the bank",
      copy: "Copy letter",
      copied: "Copied ✓",
      source: "Source: RBI circular RBI/2019-20/67 of 20 September 2019, Annex. Days are calendar days.",
      notAdvice: "This applies RBI's published rules to the facts you enter. It is not legal advice, and the bank may say the payment went through. If it does, ask for proof.",
    },
  },
  {
    meta: {
      title: "UPI या कार्ड पेमेंट फ़ेल हुआ पर पैसा कट गया: बैंक के पास कितने दिन हैं",
      description: "RBI के नियमों से जानें बैंक को पैसा किस तारीख़ तक लौटाना था और देर होने पर ₹100 प्रतिदिन कितना बनता है। तारीख़ वाला पत्र पाएँ। मुफ़्त, बिना साइनअप।",
    },
    kicker: "फ़ेल पेमेंट",
    home: {
      title: "पैसा कट गया पर पेमेंट फ़ेल हुआ?",
      body: "देखें बैंक को पैसा किस दिन तक लौटाना था, हर दिन की देरी पर ₹100 का मुआवज़ा, और पत्र।",
      cta: "मेरा फ़ेल पेमेंट जाँचें",
    },
    title: "पैसा कट गया, पेमेंट फ़ेल हुआ",
    lead: "RBI ने बैंक के लिए पैसा लौटाने की आख़िरी तारीख़ तय की है, और देर पर हर दिन के ₹100, बिना आपके माँगे। तारीख़ भरें और देखें आप कहाँ हैं।",
    privacy: "आप जो भी लिखते हैं वह आपके ब्राउज़र में ही रहता है। हमें कुछ नहीं भेजा जाता।",
    form: {
      channel: "यह किस तरह का पेमेंट था?",
      channels: {
        upi_not_credited: "UPI: मेरा पैसा कटा, सामने वाले को नहीं मिला",
        upi_merchant: "UPI: दुकान या ऐप को दिया, पैसा कटा, पर पुष्टि नहीं आई",
        imps: "IMPS: पैसा कटा, सामने वाले को नहीं मिला",
        card_to_card: "कार्ड से कार्ड ट्रांसफ़र: पैसा कटा, जमा नहीं हुआ",
        card_pos: "दुकान पर कार्ड: पैसा कटा, दुकान पर पुष्टि नहीं",
        card_online: "ऑनलाइन कार्ड: पैसा कटा, वेबसाइट से पुष्टि नहीं",
        atm: "ATM: पैसा कटा, कैश नहीं मिला",
      },
      bank: "आपका बैंक",
      bankOther: "कोई और बैंक",
      amount: "राशि (₹)",
      reference: "UTR या संदर्भ संख्या",
      name: "आपका नाम",
      transactionOn: "पेमेंट की तारीख़",
      reversed: "क्या पैसा वापस आ गया?",
      reversedOn: "वापस आने की तारीख़",
      yes: "हाँ",
      no: "अभी नहीं",
    },
    result: {
      title: "RBI के नियम क्या कहते हैं",
      empty: "पेमेंट का प्रकार और तारीख़ चुनें, आख़िरी तारीख़ यहाँ दिखेगी।",
      due: "बैंक को {date} तक पैसा लौटाना था।",
      late: "यह {days} दिन देर से है।",
      onTime: "अभी देर नहीं हुई है।",
      owed: "अब तक देय मुआवज़ा: {amount}",
      perDay: "आख़िरी तारीख़ के बाद हर दिन के ₹100, बिना आपके माँगे आपके खाते में जमा होने चाहिए।",
      sendTo: "पत्र बैंक के नोडल अधिकारी को भेजें: {email}",
      letter: "बैंक के नाम आपका पत्र",
      copy: "पत्र कॉपी करें",
      copied: "कॉपी हो गया ✓",
      source: "स्रोत: RBI परिपत्र RBI/2019-20/67, 20 सितंबर 2019, अनुलग्नक। दिन कैलेंडर के दिन हैं।",
      notAdvice: "यह RBI के प्रकाशित नियम आपके भरे तथ्यों पर लागू करता है। यह क़ानूनी सलाह नहीं है, और बैंक कह सकता है कि पेमेंट पूरा हुआ। ऐसा कहे तो सबूत माँगें।",
    },
  }
);
