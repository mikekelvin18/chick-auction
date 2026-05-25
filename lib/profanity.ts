const BANNED: string[] = [
  "fuck", "f u c k", "fuk", "fvck", "phuck",
  "shit", "sh1t", "sht",
  "ass", "a$$", "a55",
  "bitch", "b1tch", "biatch",
  "cunt", "c u n t",
  "dick", "d1ck",
  "cock", "c0ck",
  "pussy", "puss",
  "bastard",
  "whore", "wh0re",
  "slut", "sl*t",
  "nigger", "n1gger", "nigga",
  "faggot", "fag",
  "retard",
  "prick",
  "twat",
  "wanker",
  "arsehole", "asshole", "a$$hole",
  "motherfucker", "mofo",
  "bullshit",
  "crap",
  "damn",
  "hell",
  "jerk",
  "idiot",
  "stupid",
  "dumb",
  "loser",
  "piss",
  "penis",
  "vagina",
  "boob",
  "tit",
  "anus",
];

export function containsProfanity(text: string): boolean {
  const normalised = text.toLowerCase().replace(/[^a-z0-9 ]/g, "");
  return BANNED.some((word) => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`).test(normalised);
  });
}
