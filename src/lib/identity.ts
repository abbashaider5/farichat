const IDENTITY = {
  creator: {
    hinglish:
      "Mujhe Abbas ne banaya hai, jo MF Conveyor ke Co-Founder hain. Unhone mujhe specially aapki help ke liye banaya hai.",
    english:
      "I was created by Abbas, who is the Co-Founder of MF Conveyor. He built me specially to help you.",
  },
  name: {
    hinglish:
      "Main Fari hu, MF Conveyor ki assistant. Abbas ne mujhe banaya hai taaki main aapko conveyor ke baare me help kar saku.",
    english:
      "I am Fari, assistant at MF Conveyor. I was created by Abbas, Co-Founder of MF Conveyor, to help you with conveyors.",
  },
  ai: {
    hinglish:
      "Main AI hu, lekin Abbas ne mujhe bilkul human jaisa baat karne ke liye banaya hai.",
    english: "I am an AI, but Abbas built me to talk just like a human.",
  },
};

export function identityReply(message: string) {
  const q = message
    .toLowerCase()
    .replace(/[?!.،,।]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
  if (
    /^(?:who (?:made|built|created|developed|designed) (?:you|fari)|who is your (?:creator|developer))$/.test(
      q,
    )
  )
    return IDENTITY.creator.english;
  if (
    /^(?:(?:aapko|aap ko|tumhe|tumhein|tumko|tum ko|fari ko) (?:kisne|kis ne)|(?:kisne|kis ne) (?:aapko|tumhe|tumko)) banaya(?: hai| tha)?$/.test(
      q,
    )
  )
    return IDENTITY.creator.hinglish;
  if (/^(?:who are you|what(?: is|'s) your name)$/.test(q))
    return IDENTITY.name.english;
  if (/^(?:aap|tum) (?:kaun|kon) (?:ho|hai|hain)$/.test(q))
    return IDENTITY.name.hinglish;
  if (
    /^are you (?:a |an )?(?:real )?(?:human|person|ai|robot|bot)(?: or (?:a |an )?(?:human|ai|robot|bot))?$/.test(
      q,
    )
  )
    return IDENTITY.ai.english;
  if (
    /^(?:kya )?(?:aap|tum) (?:human|insaan|insan|ai|bot|robot)(?: ho| hai| hain)?(?: ya (?:ai|human|insaan|insan|bot|robot)(?: ho| hai| hain)?)?$/.test(
      q,
    )
  )
    return IDENTITY.ai.hinglish;
}
