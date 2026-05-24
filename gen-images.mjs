// Generate Pollinations.ai image URLs for all puzzles
// Run: node gen-images.mjs

const themes = {
  horror: {
    surface: "eerie atmospheric dark illustration, horror style, cinematic shadows",
    reveal: "horror comic panel dramatic reveal, dark atmosphere, cinematic",
  },
  comedy: {
    surface: "whimsical dark comedy illustration, stylized, warm tones",
    reveal: "dark comedy comic panel reveal, ironic, expressive, stylized",
  },
  mystery: {
    surface: "noir detective illustration, dramatic shadows, atmospheric",
    reveal: "mystery comic panel finale, detective story, atmospheric noir",
  },
  scifi: {
    surface: "sci-fi cosmic illustration, ethereal lighting, futuristic",
    reveal: "sci-fi comic panel revelation, cosmic, mind-bending, ethereal",
  },
  historical: {
    surface: "vintage historical illustration, sepia tones, antique style",
    reveal: "historical comic panel vintage, dramatic period illustration",
  },
};

const puzzles = [
  { id: "cabin_footsteps", theme: "horror", surface: "remote cabin in dark woods, footsteps at night, creepy atmosphere" },
  { id: "mirror_selfie", theme: "horror", surface: "teenager taking mirror selfie, dark basement door reflection, creepy discovery" },
  { id: "last_text", theme: "horror", surface: "woman receiving text message in dark house, mysterious phone, suspense" },
  { id: "gun_hiccups", theme: "comedy", surface: "woman in bar, bartender pointing gun, surprising twist, humorous" },
  { id: "ventriloquist_dinner", theme: "comedy", surface: "ventriloquist at restaurant with dummy, dramatic argument, dark humor" },
  { id: "eleventh_finger", theme: "comedy", surface: "magician performing finger trick on stage, audience gasping, theatrical" },
  { id: "turtle_soup_classic", theme: "mystery", surface: "man in seaside restaurant tasting soup, dramatic revelation, noir" },
  { id: "locked_library", theme: "mystery", surface: "locked library room, dead body, puddle of water, mysterious crime scene" },
  { id: "birthday_cake_betrayal", theme: "mystery", surface: "woman baking birthday cake, husband discovering secret, domestic mystery" },
  { id: "time_loop_breakfast", theme: "scifi", surface: "man seeing his double through window, time paradox, surreal morning" },
  { id: "mars_journal", theme: "scifi", surface: "astronaut on Mars finding skeleton in spacesuit, cosmic mystery, red planet" },
  { id: "empty_room_message", theme: "scifi", surface: "scientist in underground lab finding mysterious notes, time loop, sterile facility" },
  { id: "viking_grave_goods", theme: "historical", surface: "archaeologists opening Viking grave, ancient skeleton with modern object, mysterious" },
  { id: "titanic_swim", theme: "historical", surface: "man canceling Titanic ticket after nightmare, vintage 1912 atmosphere, dramatic" },
  { id: "lighthouse_keepers", theme: "historical", surface: "three lighthouse keepers vanished, empty dinner table, remote Scottish island, storm" },
];

for (const p of puzzles) {
  const t = themes[p.theme];
  const surfacePrompt = `${t.surface}, ${p.surface}`;
  const revealPrompt = `${t.reveal}, ${p.surface}`;
  const surfaceUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(surfacePrompt)}?width=512&height=512&nologo=true`;
  const revealUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(revealPrompt)}?width=512&height=512&nologo=true`;
  console.log(`${p.id}:`);
  console.log(`  surface: "${surfaceUrl}"`);
  console.log(`  reveal: "${revealUrl}"`);
}
