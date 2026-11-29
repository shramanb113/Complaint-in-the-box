import type { TemplateId } from "@nyaypatra/core";
import { defineMessages } from "../define";

export interface SeoStrings {
  hub: { title: string; description: string; intro: string; kicker: string };
  page: {
    kicker: string;
    metaTitle: string;
    metaDescription: string;
    cta: string;
    ctaNote: string;
    readyTitle: string;
    stepsTitle: string;
    steps: { title: string; body: string }[];
    faqTitle: string;
    faq: { q: string; a: string }[];
    moreCompany: string;
    moreProblem: string;
    hubLink: string;
    company: {
      title: string;
      legalName: string;
      startHere: string;
      grievanceOfficer: string;
      grievancePage: string;
      nch: string;
      escalation: string;
      faqEmail: string;
    };
  };
  problems: Record<TemplateId, { intro: string; ready: string[] }>;
}

export const seoMessages = defineMessages<SeoStrings>(
  {
    hub: {
      kicker: "All problems",
      title: "Complaint letters for refunds, UPI and delivery problems",
      description: "Pick your app and your problem, and get a dated complaint letter in English and Hindi. Free, no signup.",
      intro: "Pick the app, then the problem. Each page explains what to have ready and takes you straight to the letter.",
    },
    page: {
      kicker: "Complaint letter",
      metaTitle: "{platform}: {problem}. Free complaint letter",
      metaDescription:
        "{problem} on {platform}? Get a dated complaint letter for WhatsApp and email, plus the portal fields, in English and Hindi. Free, no signup.",
      cta: "Write my letter",
      ctaNote: "Free. No signup. Takes about two minutes.",
      readyTitle: "Have these ready",
      stepsTitle: "What you get",
      steps: [
        { title: "A short chat message", body: "Paste it into the app chat first. It states the problem and a reply-by date." },
        { title: "A formal email", body: "If there is no reply by your date, send this. It cites the Consumer Protection Act, 2019." },
        { title: "Portal fields", body: "The exact text for each box on the complaint portal, so you can escalate without rewriting." },
      ],
      faqTitle: "Questions",
      faq: [
        {
          q: "Is it free?",
          a: "Yes. There is no signup and no payment. You enter the facts and get the letter.",
        },
        {
          q: "Does Nyay Patra send the complaint for me?",
          a: "No. It drafts the text from the facts you enter. You send it yourself, so check names, amounts and dates first. It is not a lawyer and does not file cases.",
        },
        {
          q: "What if {platform} does not reply?",
          a: "The letter sets a reply-by date. If that date passes, the letter says you will escalate to the National Consumer Helpline (1915), and you can do that with the same dates and facts.",
        },
      ],
      moreCompany: "Other problems with {platform}",
      moreProblem: "{problem} on other apps",
      hubLink: "See all problems",
      company: {
        title: "Where to send it at {platform}",
        legalName: "Company",
        startHere: "Start here",
        grievanceOfficer: "Grievance Officer",
        grievancePage: "Grievance page",
        nch: "On the National Consumer Helpline, pick",
        escalation: "{platform}'s own escalation steps",
        faqEmail: "You can also write to the Grievance Officer at {email}.",
      },
    },
    problems: {
      ecom_wrong_item: {
        intro:
          "Received something different from what you ordered on {platform}? A dated written complaint is harder to brush off than another chat message.",
        ready: ["Order ID and the date you paid", "The amount you paid", "What you ordered, what arrived, and the delivery date"],
      },
      ecom_not_delivered: {
        intro:
          "Paid on {platform} and the order never arrived? Put the payment date, the promised date and your reply-by date in writing.",
        ready: ["Order ID and the date you paid", "The amount you paid", "The promised delivery date and what support told you"],
      },
      ecom_damaged: {
        intro:
          "Order from {platform} arrived damaged? Say exactly what is broken and when it arrived, and ask for the remedy you want.",
        ready: ["Order ID and the date you paid", "The delivery date and what is damaged", "Photos of the damage, to attach when you send it"],
      },
      ecom_refund_to_wallet: {
        intro:
          "Refund from {platform} went to a wallet or store credit instead of your account? Ask in writing for it to go back to the original payment method.",
        ready: ["Order ID and how you originally paid", "The refund amount and date", "Where the money actually went"],
      },
      ecom_seller_ghosted: {
        intro:
          "A seller on {platform} stopped replying? A dated complaint shows you tried to resolve it and gives them a deadline.",
        ready: ["Order ID and the date you paid", "The dates you contacted the seller", "What you were told, if anything"],
      },
      upi_debit_merchant_no_credit: {
        intro:
          "Money left your account through {platform} but the shop or person never got it? Quote the transaction details and ask for the payment to be reversed.",
        ready: ["The UTR or transaction ID", "The amount and the date it was debited", "The shop or person you paid"],
      },
      upi_double_debit: {
        intro:
          "Charged twice for one payment on {platform}? List both debits and ask for the extra one to be reversed.",
        ready: ["Both UTRs or transaction IDs", "The amount and date of each debit", "The shop or person you paid"],
      },
      food_missing_item: {
        intro:
          "An item was missing from your {platform} order? Name the item and the amount, and ask for the refund in writing.",
        ready: ["Order ID and the date of the order", "The amount you paid", "Which item was missing"],
      },
      food_wrong_item: {
        intro:
          "{platform} delivered a different item from what you ordered? Say what you ordered and what came, and ask for the refund in writing.",
        ready: ["Order ID and the date of the order", "The amount you paid", "What you ordered and what arrived"],
      },
      fee_drip_pricing: {
        intro:
          "{platform} charged more at payment than the price you saw? Set the listed price next to what you paid and ask for the extra charge to be removed.",
        ready: ["Order ID and the date you paid", "The price shown when you chose the item", "The total you were actually charged"],
      },
    },
  },
  {
    hub: {
      kicker: "सभी समस्याएँ",
      title: "रिफंड, UPI और डिलीवरी की समस्याओं के लिए शिकायत पत्र",
      description: "अपना ऐप और समस्या चुनें, और हिंदी व अंग्रेज़ी में तारीख़ वाला शिकायत पत्र पाएँ। मुफ़्त, साइनअप नहीं।",
      intro: "पहले ऐप चुनें, फिर समस्या। हर पेज बताता है कि क्या तैयार रखना है और सीधे पत्र तक ले जाता है।",
    },
    page: {
      kicker: "शिकायत पत्र",
      metaTitle: "{platform}: {problem}। मुफ़्त शिकायत पत्र",
      metaDescription:
        "{platform} पर {problem}? WhatsApp और ईमेल के लिए तारीख़ वाला शिकायत पत्र और पोर्टल के फ़ील्ड पाएँ, हिंदी व अंग्रेज़ी में। मुफ़्त, साइनअप नहीं।",
      cta: "मेरा पत्र बनाएँ",
      ctaNote: "मुफ़्त। साइनअप नहीं। लगभग दो मिनट।",
      readyTitle: "ये तैयार रखें",
      stepsTitle: "आपको क्या मिलेगा",
      steps: [
        { title: "छोटा चैट संदेश", body: "इसे पहले ऐप की चैट में भेजें। इसमें समस्या और जवाब की आख़िरी तारीख़ होती है।" },
        { title: "औपचारिक ईमेल", body: "तारीख़ तक जवाब न मिले तो यह भेजें। इसमें उपभोक्ता संरक्षण अधिनियम, 2019 का हवाला है।" },
        { title: "पोर्टल के फ़ील्ड", body: "शिकायत पोर्टल के हर बॉक्स के लिए तैयार पाठ, ताकि आगे बढ़ते समय दोबारा न लिखना पड़े।" },
      ],
      faqTitle: "सवाल",
      faq: [
        {
          q: "क्या यह मुफ़्त है?",
          a: "हाँ। न साइनअप, न भुगतान। आप तथ्य भरते हैं और पत्र पाते हैं।",
        },
        {
          q: "क्या Nyay Patra शिकायत मेरी ओर से भेजता है?",
          a: "नहीं। यह आपके दिए तथ्यों से पाठ का मसौदा बनाता है। भेजना आपको ख़ुद है, इसलिए नाम, राशि और तारीख़ें पहले जाँच लें। यह वकील नहीं है और मामले दर्ज नहीं करता।",
        },
        {
          q: "अगर {platform} जवाब न दे तो?",
          a: "पत्र में जवाब की आख़िरी तारीख़ होती है। तारीख़ निकल जाए तो पत्र के अनुसार आप राष्ट्रीय उपभोक्ता हेल्पलाइन (1915) जा सकते हैं, उन्हीं तारीख़ों और तथ्यों के साथ।",
        },
      ],
      moreCompany: "{platform} की दूसरी समस्याएँ",
      moreProblem: "दूसरे ऐप पर: {problem}",
      hubLink: "सभी समस्याएँ देखें",
      company: {
        title: "{platform} को कहाँ भेजें",
        legalName: "कंपनी",
        startHere: "यहाँ से शुरू करें",
        grievanceOfficer: "शिकायत अधिकारी",
        grievancePage: "शिकायत पृष्ठ",
        nch: "राष्ट्रीय उपभोक्ता हेल्पलाइन पर चुनें",
        escalation: "{platform} के अपने शिकायत स्तर",
        faqEmail: "आप शिकायत अधिकारी को {email} पर भी लिख सकते हैं।",
      },
    },
    problems: {
      ecom_wrong_item: {
        intro:
          "{platform} पर मँगाए सामान की जगह कुछ और आया? चैट के एक और संदेश से ज़्यादा असर तारीख़ वाली लिखित शिकायत का होता है।",
        ready: ["ऑर्डर ID और भुगतान की तारीख़", "आपने कितना भुगतान किया", "आपने क्या मँगाया, क्या आया, और डिलीवरी की तारीख़"],
      },
      ecom_not_delivered: {
        intro:
          "{platform} पर भुगतान किया और ऑर्डर पहुँचा ही नहीं? भुगतान की तारीख़, वादे की तारीख़ और जवाब की आख़िरी तारीख़ लिखित में रखें।",
        ready: ["ऑर्डर ID और भुगतान की तारीख़", "आपने कितना भुगतान किया", "वादा की गई डिलीवरी की तारीख़ और सपोर्ट ने क्या कहा"],
      },
      ecom_damaged: {
        intro:
          "{platform} का ऑर्डर टूटा हुआ आया? साफ़ लिखें कि क्या टूटा है और कब पहुँचा, और बताएँ कि आप क्या समाधान चाहते हैं।",
        ready: ["ऑर्डर ID और भुगतान की तारीख़", "डिलीवरी की तारीख़ और क्या टूटा है", "नुक़सान की फ़ोटो, भेजते समय साथ लगाने के लिए"],
      },
      ecom_refund_to_wallet: {
        intro:
          "{platform} का रिफंड आपके खाते की जगह वॉलेट या स्टोर क्रेडिट में गया? लिखित में माँगें कि पैसा मूल भुगतान माध्यम में लौटाया जाए।",
        ready: ["ऑर्डर ID और आपने पहले कैसे भुगतान किया", "रिफंड की राशि और तारीख़", "पैसा असल में कहाँ गया"],
      },
      ecom_seller_ghosted: {
        intro:
          "{platform} पर विक्रेता ने जवाब देना बंद कर दिया? तारीख़ वाली शिकायत दिखाती है कि आपने सुलझाने की कोशिश की और उन्हें समय-सीमा देती है।",
        ready: ["ऑर्डर ID और भुगतान की तारीख़", "विक्रेता से संपर्क की तारीख़ें", "उन्होंने जो भी कहा, अगर कुछ कहा"],
      },
      upi_debit_merchant_no_credit: {
        intro:
          "{platform} से पैसा कट गया पर दुकान या व्यक्ति को नहीं मिला? लेन-देन का ब्योरा लिखें और भुगतान वापस करने को कहें।",
        ready: ["UTR या लेन-देन ID", "राशि और पैसा कटने की तारीख़", "जिस दुकान या व्यक्ति को भुगतान किया"],
      },
      upi_double_debit: {
        intro:
          "{platform} पर एक भुगतान के लिए दो बार पैसा कटा? दोनों कटौतियाँ लिखें और अतिरिक्त वाली वापस करने को कहें।",
        ready: ["दोनों UTR या लेन-देन ID", "हर कटौती की राशि और तारीख़", "जिस दुकान या व्यक्ति को भुगतान किया"],
      },
      food_missing_item: {
        intro:
          "{platform} के ऑर्डर में कोई आइटम कम था? आइटम का नाम और राशि लिखें, और रिफंड लिखित में माँगें।",
        ready: ["ऑर्डर ID और ऑर्डर की तारीख़", "आपने कितना भुगतान किया", "कौन-सा आइटम कम था"],
      },
      food_wrong_item: {
        intro:
          "{platform} ने आपके ऑर्डर की जगह दूसरा आइटम भेज दिया? लिखें कि क्या मँगाया और क्या आया, और रिफंड लिखित में माँगें।",
        ready: ["ऑर्डर ID और ऑर्डर की तारीख़", "आपने कितना भुगतान किया", "आपने क्या मँगाया और क्या आया"],
      },
      fee_drip_pricing: {
        intro:
          "{platform} ने भुगतान के समय दिखी क़ीमत से ज़्यादा लिया? दिखी हुई क़ीमत और चुकाई गई राशि साथ रखें, और अतिरिक्त शुल्क हटाने को कहें।",
        ready: ["ऑर्डर ID और भुगतान की तारीख़", "आइटम चुनते समय दिखी क़ीमत", "आपसे असल में कितना लिया गया"],
      },
    },
  }
);
