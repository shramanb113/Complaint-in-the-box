import { defineMessages } from "../define";

export interface AirlineStrings {
  meta: { title: string; description: string };
  kicker: string;
  home: { title: string; body: string; cta: string };
  title: string;
  lead: string;
  privacy: string;
  situations: { refund: string; denied_boarding: string; cancellation: string };
  form: {
    airline: string;
    pnr: string;
    name: string;
    paidBy: string;
    paidByOptions: { card: string; cash: string; agent: string };
    cancelledOn: string;
    basicFare: string;
    fuel: string;
    fuelHint: string;
    alternate: string;
    alternateOptions: { within_1h: string; within_24h: string; after_24h: string; declined: string };
    block: string;
    blockOptions: { short: string; medium: string; long: string };
    informed: string;
    informedOptions: { late: string; early: string };
    extraordinary: string;
    noContact: string;
    alternateAccepted: string;
    yes: string;
  };
  result: {
    title: string;
    empty: string;
    refundDue: string;
    refundOverdue: string;
    refundNotYet: string;
    agentNote: string;
    compensation: string;
    refundToo: string;
    none: string;
    reasons: { informed_in_time: string; extraordinary: string; no_contact: string; alternate_accepted: string; alternate_within_1h: string };
    letter: string;
    copy: string;
    copied: string;
    source: string;
    notAdvice: string;
  };
}

export const airlineMessages = defineMessages<AirlineStrings>(
  {
    meta: {
      title: "Flight refund, cancellation or denied boarding: what the airline owes you",
      description: "Work out the refund deadline or compensation the DGCA rules give you, and get a dated letter for the airline's Nodal Officer. Free, no signup.",
    },
    kicker: "Airlines",
    home: { title: "Flight refund, cancelled or denied boarding?", body: "See the deadline or compensation the DGCA rules give you, and get a letter for the airline.", cta: "What the airline owes me" },
    title: "What the airline owes you",
    lead: "Refund late, flight cancelled, or turned away at the gate? The DGCA rules set fixed deadlines and amounts. Enter your facts and get the number and a letter.",
    privacy: "Everything you type stays in your browser. Nothing is sent to us.",
    situations: { refund: "Refund not received", denied_boarding: "Denied boarding", cancellation: "Flight cancelled" },
    form: {
      airline: "Airline",
      pnr: "Booking reference (PNR)",
      name: "Your name",
      paidBy: "How did you pay?",
      paidByOptions: { card: "Credit or debit card", cash: "Cash at the airline", agent: "Through a travel agent or booking site" },
      cancelledOn: "Date the ticket was cancelled",
      basicFare: "Basic fare for one way (₹)",
      fuel: "Airline fuel charge for one way (₹)",
      fuelHint: "Both are listed in the fare breakup on your ticket. Leave fuel as 0 if it is not shown.",
      alternate: "What did the airline offer?",
      alternateOptions: {
        within_1h: "A flight within 1 hour of mine",
        within_24h: "A flight within 24 hours",
        after_24h: "A flight more than 24 hours later",
        declined: "I did not take the alternate flight",
      },
      block: "How long is the flight?",
      blockOptions: { short: "Up to 1 hour", medium: "1 to 2 hours", long: "More than 2 hours" },
      informed: "When did the airline tell you?",
      informedOptions: { late: "Less than 2 weeks before departure", early: "2 weeks or more before" },
      extraordinary: "The airline says it was beyond its control (weather, ATC, strike)",
      noContact: "I gave the airline no phone number or email when booking",
      alternateAccepted: "I accepted an alternate flight",
      yes: "Yes",
    },
    result: {
      title: "What the rules say",
      empty: "Fill in the facts and the amount or deadline appears here.",
      refundDue: "The refund was due by {date}.",
      refundOverdue: "It is {days} days overdue.",
      refundNotYet: "It is not overdue yet.",
      agentNote: "Because you booked through an agent or site, the airline still owes the refund: the agent is its appointed representative.",
      compensation: "Compensation owed: {amount}",
      refundToo: "You are also owed a full refund of the ticket.",
      none: "No compensation is due on these facts.",
      reasons: {
        informed_in_time: "You were told at least 2 weeks ahead.",
        extraordinary: "The rules excuse the airline in extraordinary circumstances.",
        no_contact: "The rules pay no compensation when no contact details were given at booking.",
        alternate_accepted: "You accepted an alternate flight.",
        alternate_within_1h: "An alternate flight within 1 hour means no compensation. You can still ask for meals and facilities for the wait.",
      },
      letter: "Your letter to the airline's Nodal Officer",
      copy: "Copy letter",
      copied: "Copied ✓",
      source: "Source: DGCA, CAR Section 3, Series M, Part II Rev. 3, effective 26 Mar 2026 (refunds) and Part IV Rev. 4, effective 15 Feb 2023 (denied boarding, cancellation).",
      notAdvice: "This applies the DGCA's published rules to the facts you enter. It is not legal advice, and the airline may disagree. Check the rules on dgca.gov.in if the amount is large.",
    },
  },
  {
    meta: {
      title: "फ़्लाइट का रिफंड, रद्द उड़ान या बोर्डिंग से मना: एयरलाइन पर आपका क्या बनता है",
      description: "DGCA के नियमों से रिफंड की आख़िरी तारीख़ या मुआवज़ा निकालें, और एयरलाइन के नोडल अधिकारी के लिए तारीख़ वाला पत्र पाएँ। मुफ़्त, बिना साइनअप।",
    },
    kicker: "एयरलाइन",
    home: { title: "फ़्लाइट का रिफंड, रद्द उड़ान या बोर्डिंग से मना?", body: "DGCA के नियमों से आख़िरी तारीख़ या मुआवज़ा देखें, और एयरलाइन के लिए पत्र पाएँ।", cta: "एयरलाइन पर मेरा क्या बनता है" },
    title: "एयरलाइन पर आपका क्या बनता है",
    lead: "रिफंड लेट है, उड़ान रद्द हुई, या गेट पर रोक दिया गया? DGCA के नियमों में तय समय-सीमा और रक़म हैं। अपनी जानकारी भरें और रक़म और पत्र पाएँ।",
    privacy: "आप जो भी लिखते हैं वह आपके ब्राउज़र में ही रहता है। हमें कुछ नहीं भेजा जाता।",
    situations: { refund: "रिफंड नहीं मिला", denied_boarding: "बोर्डिंग से मना किया गया", cancellation: "उड़ान रद्द हुई" },
    form: {
      airline: "एयरलाइन",
      pnr: "बुकिंग संदर्भ (PNR)",
      name: "आपका नाम",
      paidBy: "भुगतान कैसे किया?",
      paidByOptions: { card: "क्रेडिट या डेबिट कार्ड", cash: "एयरलाइन के ऑफ़िस में नकद", agent: "ट्रैवल एजेंट या बुकिंग साइट से" },
      cancelledOn: "टिकट रद्द होने की तारीख़",
      basicFare: "एक तरफ़ का बेसिक किराया (₹)",
      fuel: "एक तरफ़ का एयरलाइन फ़्यूल चार्ज (₹)",
      fuelHint: "दोनों आपके टिकट के किराया-विवरण में होते हैं। फ़्यूल चार्ज न दिखे तो 0 रखें।",
      alternate: "एयरलाइन ने क्या दिया?",
      alternateOptions: {
        within_1h: "मेरी उड़ान के 1 घंटे के भीतर की उड़ान",
        within_24h: "24 घंटे के भीतर की उड़ान",
        after_24h: "24 घंटे से ज़्यादा बाद की उड़ान",
        declined: "मैंने वैकल्पिक उड़ान नहीं ली",
      },
      block: "उड़ान कितनी लंबी है?",
      blockOptions: { short: "1 घंटे तक", medium: "1 से 2 घंटे", long: "2 घंटे से ज़्यादा" },
      informed: "एयरलाइन ने आपको कब बताया?",
      informedOptions: { late: "रवानगी से 2 हफ़्ते से कम पहले", early: "2 हफ़्ते या उससे ज़्यादा पहले" },
      extraordinary: "एयरलाइन कहती है कि यह उसके बस में नहीं था (मौसम, ATC, हड़ताल)",
      noContact: "बुकिंग के समय मैंने एयरलाइन को फ़ोन नंबर या ईमेल नहीं दिया",
      alternateAccepted: "मैंने वैकल्पिक उड़ान ले ली",
      yes: "हाँ",
    },
    result: {
      title: "नियम क्या कहते हैं",
      empty: "जानकारी भरें, रक़म या आख़िरी तारीख़ यहाँ दिखेगी।",
      refundDue: "रिफंड {date} तक देय था।",
      refundOverdue: "यह {days} दिन देर से है।",
      refundNotYet: "अभी देर नहीं हुई है।",
      agentNote: "आपने एजेंट या साइट से बुक किया, फिर भी रिफंड की ज़िम्मेदारी एयरलाइन की है: एजेंट उसका नियुक्त प्रतिनिधि है।",
      compensation: "देय मुआवज़ा: {amount}",
      refundToo: "टिकट का पूरा रिफंड भी आपका बनता है।",
      none: "इन तथ्यों पर कोई मुआवज़ा देय नहीं है।",
      reasons: {
        informed_in_time: "आपको कम से कम 2 हफ़्ते पहले बता दिया गया था।",
        extraordinary: "असाधारण परिस्थितियों में नियम एयरलाइन को छूट देते हैं।",
        no_contact: "बुकिंग पर संपर्क जानकारी न देने पर नियमों में मुआवज़ा नहीं मिलता।",
        alternate_accepted: "आपने वैकल्पिक उड़ान ले ली।",
        alternate_within_1h: "1 घंटे के भीतर की वैकल्पिक उड़ान पर मुआवज़ा नहीं बनता। इंतज़ार के लिए भोजन और सुविधाएँ फिर भी माँग सकते हैं।",
      },
      letter: "एयरलाइन के नोडल अधिकारी को आपका पत्र",
      copy: "पत्र कॉपी करें",
      copied: "कॉपी हो गया ✓",
      source: "स्रोत: DGCA, CAR सेक्शन 3, सीरीज़ M, भाग II रेव. 3, 26 मार्च 2026 से लागू (रिफंड) और भाग IV रेव. 4, 15 फ़रवरी 2023 से लागू (बोर्डिंग से मना, रद्द उड़ान)।",
      notAdvice: "यह DGCA के प्रकाशित नियम आपके भरे तथ्यों पर लागू करता है। यह क़ानूनी सलाह नहीं है, और एयरलाइन असहमत हो सकती है। रक़म बड़ी हो तो dgca.gov.in पर नियम जाँच लें।",
    },
  }
);
