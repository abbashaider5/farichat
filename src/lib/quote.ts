export const english = {
  title: "Request a Quote",
  name: "Name",
  phone: "Phone Number",
  email: "Email Address",
  invite:
    "I'd be happy to help! Please fill out this quick form so our team can get in touch.",
  submit: "Submit Request",
  sending: "Sending…",
  close: "Close",
  thanks: "Thank you! Our team will contact you soon.",
  received:
    "We already have your details. Our team will follow up with a quote.",
  invalid: "Please enter your name, a valid phone number and email address.",
  failed: "We couldn't confirm your request. Please try again.",
  ask: "Ask Fari anything…",
  belt: "Belt Conveyor",
  roller: "Roller Conveyor",
};
export type QuoteCopy = typeof english;
export const hinglish: QuoteCopy = {
  title: "Quote ke liye request karein",
  name: "Naam",
  phone: "Phone number",
  email: "Email address",
  invite:
    "Bilkul, main aapki help karungi! Bas ye chhota sa form bhar dijiye taaki hamari team aapse baat kar sake.",
  submit: "Request bhejein",
  sending: "Bhej rahe hain…",
  close: "Band karein",
  thanks: "Shukriya! Hamari team jald hi aapse baat karegi.",
  received:
    "Aapki details mil gayi hain. Hamari team quote ke liye aapse baat karegi.",
  invalid: "Apna naam, sahi phone number aur email address daalein.",
  failed: "Request confirm nahi hui. Kripya phir se try karein.",
  ask: "Fari se kuch bhi poochhein…",
  belt: "Belt Conveyor",
  roller: "Roller Conveyor",
};
export const hindi: QuoteCopy = {
  title: "कोटेशन का अनुरोध करें",
  name: "नाम",
  phone: "फ़ोन नंबर",
  email: "ईमेल पता",
  invite:
    "मुझे आपकी मदद करके खुशी होगी! कृपया यह छोटा सा फ़ॉर्म भर दें ताकि हमारी टीम आपसे संपर्क कर सके।",
  submit: "अनुरोध भेजें",
  sending: "भेज रहे हैं…",
  close: "बंद करें",
  thanks: "धन्यवाद! हमारी टीम जल्द ही आपसे संपर्क करेगी।",
  received: "हमें आपकी जानकारी मिल गई है। हमारी टीम कोटेशन के लिए आपसे संपर्क करेगी।",
  invalid: "कृपया अपना नाम, सही फ़ोन नंबर और ईमेल पता दर्ज करें।",
  failed: "अनुरोध की पुष्टि नहीं हुई। कृपया फिर से प्रयास करें।",
  ask: "फ़ारी से कुछ भी पूछें…",
  belt: "बेल्ट कन्वेयर",
  roller: "रोलर कन्वेयर",
};
export function validContact(name: string, phone: string, email: string) {
  return (
    name.length >= 2 &&
    name.length <= 120 &&
    !/^[=+\-@]/.test(name) &&
    /^\+?[1-9]\d{7,14}$/.test(phone.replace(/[\s()-]/g, "")) &&
    /^[^\s@=+\-][^\s@]*@[^\s@]+\.[^\s@]{2,}$/.test(email) &&
    email.length <= 160
  );
}
