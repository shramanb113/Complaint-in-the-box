import { defineMessages } from "../define";

export interface OutcomeStrings {
  title: string;
  intro: string;
  resultLegend: string;
  results: { yes: string; partly: string; no: string };
  stepLegend: string;
  steps: { chat: string; grievance_officer: string; helpline: string; commission: string; other: string };
  amountLegend: string;
  amountNone: string;
  amounts: { under_500: string; "500_2000": string; "2000_10000": string; over_10000: string };
  submit: string;
  privacy: string;
  thanksTitle: string;
  thanksBody: string;
  home: string;
  errors: { invalid: string; limit: string; save: string; missing: string };
  summary: { title: string; line: string; step: string; note: string };
  stepNames: { chat: string; grievance_officer: string; helpline: string; commission: string; other: string };
}

export const outcomeMessages = defineMessages<OutcomeStrings>(
  {
    title: "Did you get your money back?",
    intro: "Two taps help the next person. This is anonymous: we keep only the company, the kind of problem and your answers below, never your name, letter or order.",
    resultLegend: "Did it work?",
    results: { yes: "Yes, I got it all", partly: "Partly", no: "Not yet" },
    stepLegend: "Where was it settled, or where are you now?",
    steps: {
      chat: "The app chat",
      grievance_officer: "The Grievance Officer",
      helpline: "National Consumer Helpline (1915)",
      commission: "Consumer Commission",
      other: "Somewhere else",
    },
    amountLegend: "About how much came back?",
    amountNone: "Prefer not to say",
    amounts: { under_500: "Under ₹500", "500_2000": "₹500 to ₹2,000", "2000_10000": "₹2,000 to ₹10,000", over_10000: "Over ₹10,000" },
    submit: "Send anonymously",
    privacy: "We store no name, no IP address and no letter details. Numbers for a company are shown publicly only after many people have reported.",
    thanksTitle: "Thank you.",
    thanksBody: "Your answer is saved without your name. It helps show which companies actually pay.",
    home: "Back to the home page",
    errors: {
      invalid: "Something was missing. Please answer the first two questions.",
      missing: "This link does not say which company it is about. Please open it again from your letter page.",
      limit: "Too many answers from this connection for now. Please try again in an hour.",
      save: "We could not save that. Please try again in a moment.",
    },
    summary: {
      title: "What people who used Nyay Patra reported",
      line: "{gotMoney} of {total} people who reported on {platform}: {problem} got money back, in full or in part.",
      step: "Most of them were settled at: {step}.",
      note: "Self-reported and anonymous. Not a ranking, and not a promise about your case.",
    },
    stepNames: { chat: "the app chat", grievance_officer: "the Grievance Officer", helpline: "the National Consumer Helpline", commission: "a Consumer Commission", other: "another route" },
  },
  {
    title: "क्या आपका पैसा वापस मिला?",
    intro: "दो टैप अगले व्यक्ति के काम आते हैं। यह गुमनाम है: हम सिर्फ़ कंपनी, समस्या का प्रकार और नीचे के आपके जवाब रखते हैं, आपका नाम, पत्र या ऑर्डर कभी नहीं।",
    resultLegend: "क्या काम हुआ?",
    results: { yes: "हाँ, पूरा मिला", partly: "कुछ हद तक", no: "अभी नहीं" },
    stepLegend: "समाधान कहाँ हुआ, या अभी आप कहाँ हैं?",
    steps: {
      chat: "ऐप की चैट में",
      grievance_officer: "शिकायत अधिकारी के पास",
      helpline: "राष्ट्रीय उपभोक्ता हेल्पलाइन (1915)",
      commission: "उपभोक्ता आयोग",
      other: "कहीं और",
    },
    amountLegend: "लगभग कितना पैसा वापस आया?",
    amountNone: "बताना नहीं चाहता/चाहती",
    amounts: { under_500: "₹500 से कम", "500_2000": "₹500 से ₹2,000", "2000_10000": "₹2,000 से ₹10,000", over_10000: "₹10,000 से ज़्यादा" },
    submit: "गुमनाम भेजें",
    privacy: "हम कोई नाम, IP पता या पत्र का ब्योरा नहीं रखते। किसी कंपनी के आँकड़े सार्वजनिक तभी दिखते हैं जब बहुत लोग बता चुके हों।",
    thanksTitle: "धन्यवाद।",
    thanksBody: "आपका जवाब बिना नाम के सेव हो गया। इससे पता चलता है कि कौन-सी कंपनियाँ सच में पैसा लौटाती हैं।",
    home: "होम पेज पर वापस",
    errors: {
      invalid: "कुछ छूट गया। कृपया पहले दो सवालों के जवाब दें।",
      missing: "इस लिंक में नहीं बताया गया कि यह किस कंपनी के बारे में है। कृपया इसे अपने पत्र वाले पेज से दोबारा खोलें।",
      limit: "इस कनेक्शन से अभी बहुत जवाब आ चुके हैं। कृपया एक घंटे बाद कोशिश करें।",
      save: "हम इसे सेव नहीं कर पाए। कृपया थोड़ी देर बाद फिर कोशिश करें।",
    },
    summary: {
      title: "Nyay Patra इस्तेमाल करने वालों ने क्या बताया",
      line: "{platform}: {problem} पर बताने वाले {total} में से {gotMoney} लोगों को पैसा वापस मिला, पूरा या आंशिक।",
      step: "इनमें से ज़्यादातर का समाधान यहाँ हुआ: {step}।",
      note: "ये खुद बताए गुमनाम आँकड़े हैं। यह कोई रैंकिंग नहीं है, और आपके मामले का वादा भी नहीं।",
    },
    stepNames: { chat: "ऐप की चैट", grievance_officer: "शिकायत अधिकारी", helpline: "राष्ट्रीय उपभोक्ता हेल्पलाइन", commission: "उपभोक्ता आयोग", other: "कोई और रास्ता" },
  }
);
