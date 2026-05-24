const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "..", "public", "images", "puzzles");
fs.mkdirSync(OUT, { recursive: true });

// Theme colors for placeholders
const THEME_STYLES = {
  horror: { bg: "#1a0008", accent: "#8B0000", icon: "🩸" },
  comedy: { bg: "#1a1000", accent: "#8B7500", icon: "🎭" },
  mystery: { bg: "#00081a", accent: "#1a3a5c", icon: "🔍" },
  scifi: { bg: "#000a1a", accent: "#004466", icon: "🚀" },
  historical: { bg: "#1a0e00", accent: "#5c3a1a", icon: "📜" },
};

const PUZZLES = [
  { id: "cabin_footsteps", theme: "horror", label: "Cabin Footsteps" },
  { id: "mirror_selfie", theme: "horror", label: "Mirror Selfie" },
  { id: "last_text", theme: "horror", label: "Last Text" },
  { id: "gun_hiccups", theme: "comedy", label: "Gun Hiccups" },
  { id: "ventriloquist_dinner", theme: "comedy", label: "Ventriloquist Dinner" },
  { id: "eleventh_finger", theme: "comedy", label: "Eleventh Finger" },
  { id: "turtle_soup_classic", theme: "mystery", label: "Turtle Soup Classic" },
  { id: "locked_library", theme: "mystery", label: "Locked Library" },
  { id: "birthday_cake_betrayal", theme: "mystery", label: "Birthday Cake Betrayal" },
  { id: "time_loop_breakfast", theme: "scifi", label: "Time Loop Breakfast" },
  { id: "mars_journal", theme: "scifi", label: "Mars Journal" },
  { id: "empty_room_message", theme: "scifi", label: "Empty Room Message" },
  { id: "viking_grave_goods", theme: "historical", label: "Viking Grave Goods" },
  { id: "titanic_swim", theme: "historical", label: "Titanic Swim" },
  { id: "lighthouse_keepers", theme: "historical", label: "Lighthouse Keepers" },
];

function svgPlaceholder(theme, label, isReveal) {
  const s = THEME_STYLES[theme];
  const accent2 = isReveal ? "#E8B86D" : s.accent;
  const title = isReveal ? `${label} — Reveal` : label;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${s.bg}"/>
  <circle cx="256" cy="200" r="80" fill="${accent2}" opacity="0.15"/>
  <circle cx="256" cy="200" r="50" fill="${accent2}" opacity="0.1"/>
  <text x="256" y="220" text-anchor="middle" font-size="64" fill="${accent2}" opacity="0.6">${s.icon}</text>
  <text x="256" y="340" text-anchor="middle" font-family="serif" font-size="22" fill="#9593A4">${title}</text>
  <text x="256" y="370" text-anchor="middle" font-family="monospace" font-size="11" fill="#5B5968">${theme.toUpperCase()}</text>
  <rect x="48" y="432" width="416" height="1" fill="${accent2}" opacity="0.12"/>
  <text x="256" y="460" text-anchor="middle" font-family="monospace" font-size="10" fill="#5B5968">NEBULA NOIR</text>
</svg>`;
}

for (const p of PUZZLES) {
  for (const type of ["surface", "reveal"]) {
    const fname = `${p.id}-${type}.svg`;
    const svg = svgPlaceholder(p.theme, p.label, type === "reveal");
    fs.writeFileSync(path.join(OUT, fname), svg);
    console.log(`  OK   ${fname}`);
  }
}
console.log(`Generated ${PUZZLES.length * 2} placeholder images in ${OUT}`);
