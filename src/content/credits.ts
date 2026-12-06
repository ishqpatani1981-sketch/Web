/**
 * Third-party media and assets used on the site, with their licences.
 * Keep in step with scripts/media/build-hero-reel.sh and scripts/media/stock-sources.json.
 */

export const heroClips = [
  { id: 4457, title: "Tower bridge in London during sunset", url: "https://mixkit.co/free-stock-video/tower-bridge-in-london-during-sunset-4457/" },
  { id: 3977, title: "View of a window with a curtain", url: "https://mixkit.co/free-stock-video/view-of-a-window-with-a-curtain-3977/" },
  { id: 3110, title: "Minimalist room with gray sofa", url: "https://mixkit.co/free-stock-video/minimalist-room-with-gray-sofa-3110/" },
  { id: 4009, title: "The sky above the houses of an English village", url: "https://mixkit.co/free-stock-video/the-sky-above-the-houses-of-an-english-village-4009/" },
] as const;

export const licences = {
  mixkit: { name: "Mixkit Stock Video Free License", url: "https://mixkit.co/license/#videoFree" },
  unsplash: { name: "Unsplash License", url: "https://unsplash.com/license" },
  ofl: { name: "SIL Open Font License 1.1", url: "https://openfontlicense.org/" },
  lucide: { name: "ISC License", url: "https://lucide.dev/license" },
  osm: { name: "Open Database License", url: "https://www.openstreetmap.org/copyright" },
} as const;
