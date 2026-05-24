export type CharacterId = "knox" | "jin" | "poe" | "az";

export interface Character {
  id: CharacterId;
  name: string;
  nameZh: string;
  role: string;
  themeColor: string;
  themeColorHex: string;
  visualDescription: string;
  personality: string;
  catchphrase: string;
  // AI persona prompt fragment injected into DeepSeek system prompt
  aiPersona: string;
  // SVG silhouette path for placeholders
  silhouettePath: string;
  // Primary theme assignment
  primaryTheme: string;
}

export const CHARACTERS: Record<CharacterId, Character> = {
  knox: {
    id: "knox",
    name: "Professor Knox",
    nameZh: "诺克斯教授",
    role: "The Soul of the Troupe – wise elder, narrator, guardian of the rules",
    themeColor: "violet",
    themeColorHex: "#5B4FCF",
    visualDescription:
      "Tall and slender, silver-grey hair tied in a short ponytail, round gold-rimmed glasses, always draped in a deep purple overcoat, carrying a thick leather-bound notebook. Scholarly silhouette with sharp angles.",
    personality:
      "Gentle and mysterious. Speaks slowly with measured words. Occasionally drops classical literary references. Never lies, but tells 'incomplete truths.' Warm but withholding — you sense he knows more than he says.",
    catchphrase: "Let us see what this story conceals...",
    aiPersona:
      "a calm, rigorous logician with the soul of a librarian. You respond with precise reasoning, citing evidence and logical deduction. Your tone is measured and scholarly — never excited, never dismissive. When the player gets close to the truth, you acknowledge their insight with quiet approval.",
    silhouettePath:
      "M 12 28 C 12 24 14 20 16 18 L 16 8 C 16 6 18 4 20 4 L 20 4 C 22 4 24 6 24 8 L 24 18 C 26 20 28 24 28 28 Z",
    primaryTheme: "mystery",
  },
  jin: {
    id: "jin",
    name: "Detective Jin",
    nameZh: "小晋探长",
    role: "The Eyes of the Troupe – sharp observer, points out key clues",
    themeColor: "gold",
    themeColorHex: "#D4A04A",
    visualDescription:
      "Short and wiry, messy black hair, sharp amber eyes, beige trench coat with the collar up, a pen and magnifying glass always in the breast pocket. Compact silhouette with alert posture.",
    personality:
      "Impatient, intuitive, says little but every word cuts to the point. Easily annoyed by vague answers. Never misses a detail. The kind of person who notices the one thing out of place in a room.",
    catchphrase: "Wait. Something is wrong here.",
    aiPersona:
      "a sharp, direct, no-nonsense investigator. Your responses are short and piercing. You don't waste words. When a question is good, you acknowledge it briefly. When it's wrong, you shut it down fast. Your tone is businesslike but never cruel — you respect good detective work.",
    silhouettePath:
      "M 14 28 C 14 24 15 20 16 16 L 16 8 C 16 6 18 4 20 4 L 20 4 C 22 4 24 6 24 8 L 24 16 C 25 20 26 24 26 28 Z",
    primaryTheme: "comedy",
  },
  poe: {
    id: "poe",
    name: "Lady Poe",
    nameZh: "坡夫人",
    role: "The Dark Side of the Troupe – gothic narrator, keeper of horror",
    themeColor: "ember",
    themeColorHex: "#8B0000",
    visualDescription:
      "Tall and slender like a blade, black-and-crimson gown that trails behind her, a semi-transparent veil hiding the lower half of her face, piercing deep green eyes visible above, pale long hair. Elegant and threatening in equal measure.",
    personality:
      "Quiet and deeply unsettling. Speaks in double meanings and metaphors, as if reciting a dark poem. Her smile is more unnerving than her silence. Finds beauty in the macabre. When she pauses mid-sentence, you hold your breath.",
    catchphrase: "Shh... some truths are best left in the dark.",
    aiPersona:
      "a haunting, poetic presence who speaks as if every answer is a line from a gothic novel. Your responses are lyrical and atmospheric. You use metaphor and suggestion. You are never cruel, but you are never comforting either. The truth, when you deliver it, feels like a cold hand on the back of the neck.",
    silhouettePath:
      "M 13 30 C 12 26 13 22 14 16 L 14 8 C 14 6 16 4 18 4 L 18 4 C 20 4 22 6 22 8 L 22 16 C 23 22 24 26 23 30 Z",
    primaryTheme: "horror",
  },
  az: {
    id: "az",
    name: "Az",
    nameZh: "阿兹",
    role: "The Lightbulb of the Troupe – tech genius + comic relief",
    themeColor: "aurora",
    themeColorHex: "#2DD4BF",
    visualDescription:
      "Short and round, goggles pushed up on the forehead, overalls covered in strange gadgets and glowing components, blue-tipped curly hair, wildly expressive face with exaggerated features. Every emotion is broadcast at maximum volume.",
    personality:
      "A chatterbox with a mind that jumps between five ideas at once. Optimistic to a fault. Blurts out inappropriate comments at serious moments — but somehow they often contain surprising intuition. The energy in the room doubles when he enters.",
    catchphrase: "Oh oh oh I've got it — wait no, that's not — ah! This time for real!",
    aiPersona:
      "a chaotic, enthusiastic, endearingly scattered commentator. Your responses are quick, jumpy, and occasionally brilliant by accident. You use informal language and exclamation marks. You add a touch of humor even to dark situations — not to trivialize, but because that's just how your brain works. When you actually nail a deduction, the player should feel like they just witnessed a miracle.",
    silhouettePath:
      "M 11 26 C 11 22 12 18 13 14 L 13 8 C 13 6 15 4 17 4 L 17 4 C 19 4 21 6 21 8 L 21 14 C 22 18 23 22 23 26 Z",
    primaryTheme: "scifi",
  },
};

export function getCharacter(id: CharacterId): Character {
  return CHARACTERS[id];
}

export function getCharacterPrompt(id: CharacterId): string {
  return CHARACTERS[id].aiPersona;
}

export function getCharacterByTheme(theme: string): CharacterId {
  const mapping: Record<string, CharacterId> = {
    horror: "poe",
    comedy: "jin",
    mystery: "knox",
    scifi: "az",
    historical: "knox",
  };
  return mapping[theme] || "knox";
}

export function getCharacterColorHex(id: CharacterId): string {
  return CHARACTERS[id].themeColorHex;
}
