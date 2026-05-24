import fs from "fs";

let src = fs.readFileSync("src/lib/puzzles.ts", "utf-8");

// Image URL map from gen-images.mjs output
const images = {
  cabin_footsteps: { s: "eerie%20atmospheric%20dark%20illustration%2C%20horror%20style%2C%20cinematic%20shadows%2C%20remote%20cabin%20in%20dark%20woods%2C%20footsteps%20at%20night%2C%20creepy%20atmosphere", r: "horror%20comic%20panel%20dramatic%20reveal%2C%20dark%20atmosphere%2C%20cinematic%2C%20remote%20cabin%20in%20dark%20woods%2C%20footsteps%20at%20night%2C%20creepy%20atmosphere" },
  mirror_selfie: { s: "eerie%20atmospheric%20dark%20illustration%2C%20horror%20style%2C%20cinematic%20shadows%2C%20teenager%20taking%20mirror%20selfie%2C%20dark%20basement%20door%20reflection%2C%20creepy%20discovery", r: "horror%20comic%20panel%20dramatic%20reveal%2C%20dark%20atmosphere%2C%20cinematic%2C%20teenager%20taking%20mirror%20selfie%2C%20dark%20basement%20door%20reflection%2C%20creepy%20discovery" },
  last_text: { s: "eerie%20atmospheric%20dark%20illustration%2C%20horror%20style%2C%20cinematic%20shadows%2C%20woman%20receiving%20text%20message%20in%20dark%20house%2C%20mysterious%20phone%2C%20suspense", r: "horror%20comic%20panel%20dramatic%20reveal%2C%20dark%20atmosphere%2C%20cinematic%2C%20woman%20receiving%20text%20message%20in%20dark%20house%2C%20mysterious%20phone%2C%20suspense" },
  gun_hiccups: { s: "whimsical%20dark%20comedy%20illustration%2C%20stylized%2C%20warm%20tones%2C%20woman%20in%20bar%2C%20bartender%20pointing%20gun%2C%20surprising%20twist%2C%20humorous", r: "dark%20comedy%20comic%20panel%20reveal%2C%20ironic%2C%20expressive%2C%20stylized%2C%20woman%20in%20bar%2C%20bartender%20pointing%20gun%2C%20surprising%20twist%2C%20humorous" },
  ventriloquist_dinner: { s: "whimsical%20dark%20comedy%20illustration%2C%20stylized%2C%20warm%20tones%2C%20ventriloquist%20at%20restaurant%20with%20dummy%2C%20dramatic%20argument%2C%20dark%20humor", r: "dark%20comedy%20comic%20panel%20reveal%2C%20ironic%2C%20expressive%2C%20stylized%2C%20ventriloquist%20at%20restaurant%20with%20dummy%2C%20dramatic%20argument%2C%20dark%20humor" },
  eleventh_finger: { s: "whimsical%20dark%20comedy%20illustration%2C%20stylized%2C%20warm%20tones%2C%20magician%20performing%20finger%20trick%20on%20stage%2C%20audience%20gasping%2C%20theatrical", r: "dark%20comedy%20comic%20panel%20reveal%2C%20ironic%2C%20expressive%2C%20stylized%2C%20magician%20performing%20finger%20trick%20on%20stage%2C%20audience%20gasping%2C%20theatrical" },
  turtle_soup_classic: { s: "noir%20detective%20illustration%2C%20dramatic%20shadows%2C%20atmospheric%2C%20man%20in%20seaside%20restaurant%20tasting%20soup%2C%20dramatic%20revelation%2C%20noir", r: "mystery%20comic%20panel%20finale%2C%20detective%20story%2C%20atmospheric%20noir%2C%20man%20in%20seaside%20restaurant%20tasting%20soup%2C%20dramatic%20revelation%2C%20noir" },
  locked_library: { s: "noir%20detective%20illustration%2C%20dramatic%20shadows%2C%20atmospheric%2C%20locked%20library%20room%2C%20dead%20body%2C%20puddle%20of%20water%2C%20mysterious%20crime%20scene", r: "mystery%20comic%20panel%20finale%2C%20detective%20story%2C%20atmospheric%20noir%2C%20locked%20library%20room%2C%20dead%20body%2C%20puddle%20of%20water%2C%20mysterious%20crime%20scene" },
  birthday_cake_betrayal: { s: "noir%20detective%20illustration%2C%20dramatic%20shadows%2C%20atmospheric%2C%20woman%20baking%20birthday%20cake%2C%20husband%20discovering%20secret%2C%20domestic%20mystery", r: "mystery%20comic%20panel%20finale%2C%20detective%20story%2C%20atmospheric%20noir%2C%20woman%20baking%20birthday%20cake%2C%20husband%20discovering%20secret%2C%20domestic%20mystery" },
  time_loop_breakfast: { s: "sci-fi%20cosmic%20illustration%2C%20ethereal%20lighting%2C%20futuristic%2C%20man%20seeing%20his%20double%20through%20window%2C%20time%20paradox%2C%20surreal%20morning", r: "sci-fi%20comic%20panel%20revelation%2C%20cosmic%2C%20mind-bending%2C%20ethereal%2C%20man%20seeing%20his%20double%20through%20window%2C%20time%20paradox%2C%20surreal%20morning" },
  mars_journal: { s: "sci-fi%20cosmic%20illustration%2C%20ethereal%20lighting%2C%20futuristic%2C%20astronaut%20on%20Mars%20finding%20skeleton%20in%20spacesuit%2C%20cosmic%20mystery%2C%20red%20planet", r: "sci-fi%20comic%20panel%20revelation%2C%20cosmic%2C%20mind-bending%2C%20ethereal%2C%20astronaut%20on%20Mars%20finding%20skeleton%20in%20spacesuit%2C%20cosmic%20mystery%2C%20red%20planet" },
  empty_room_message: { s: "sci-fi%20cosmic%20illustration%2C%20ethereal%20lighting%2C%20futuristic%2C%20scientist%20in%20underground%20lab%20finding%20mysterious%20notes%2C%20time%20loop%2C%20sterile%20facility", r: "sci-fi%20comic%20panel%20revelation%2C%20cosmic%2C%20mind-bending%2C%20ethereal%2C%20scientist%20in%20underground%20lab%20finding%20mysterious%20notes%2C%20time%20loop%2C%20sterile%20facility" },
  viking_grave_goods: { s: "vintage%20historical%20illustration%2C%20sepia%20tones%2C%20antique%20style%2C%20archaeologists%20opening%20Viking%20grave%2C%20ancient%20skeleton%20with%20modern%20object%2C%20mysterious", r: "historical%20comic%20panel%20vintage%2C%20dramatic%20period%20illustration%2C%20archaeologists%20opening%20Viking%20grave%2C%20ancient%20skeleton%20with%20modern%20object%2C%20mysterious" },
  titanic_swim: { s: "vintage%20historical%20illustration%2C%20sepia%20tones%2C%20antique%20style%2C%20man%20canceling%20Titanic%20ticket%20after%20nightmare%2C%20vintage%201912%20atmosphere%2C%20dramatic", r: "historical%20comic%20panel%20vintage%2C%20dramatic%20period%20illustration%2C%20man%20canceling%20Titanic%20ticket%20after%20nightmare%2C%20vintage%201912%20atmosphere%2C%20dramatic" },
  lighthouse_keepers: { s: "vintage%20historical%20illustration%2C%20sepia%20tones%2C%20antique%20style%2C%20three%20lighthouse%20keepers%20vanished%2C%20empty%20dinner%20table%2C%20remote%20Scottish%20island%2C%20storm", r: "historical%20comic%20panel%20vintage%2C%20dramatic%20period%20illustration%2C%20three%20lighthouse%20keepers%20vanished%2C%20empty%20dinner%20table%2C%20remote%20Scottish%20island%2C%20storm" },
};

const base = "https://image.pollinations.ai/prompt/";
const suffix = "?width=512&height=512&nologo=true";

for (const [id, { s, r }] of Object.entries(images)) {
  // Find: theme: "xxx", (before next field or before },)
  // Replace with: theme: "xxx",\n    surfaceImage: "...",\n    revealImage: "...",
  const surfaceUrl = `${base}${s}${suffix}`;
  const revealUrl = `${base}${r}${suffix}`;

  // Find the theme line for this puzzle (the line after the id)
  const idIdx = src.indexOf(`id: "${id}"`);
  if (idIdx === -1) continue;
  const slice = src.slice(idIdx);
  const themeMatch = slice.match(/theme:\s*"\w+"/);
  if (!themeMatch) continue;
  const themeEnd = idIdx + (themeMatch.index || 0) + themeMatch[0].length;

  // Check if already has surfaceImage
  const afterTheme = src.slice(themeEnd, themeEnd + 50);
  if (afterTheme.includes("surfaceImage")) continue;

  src = src.slice(0, themeEnd) + `,\n    surfaceImage: "${surfaceUrl}",\n    revealImage: "${revealUrl}"` + src.slice(themeEnd);
}

fs.writeFileSync("src/lib/puzzles.ts", src);
console.log("Done. Updated puzzles.ts with image URLs.");
