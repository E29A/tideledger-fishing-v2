// Tideledger II data: every counted thing in the title lives here, explicitly.
// 72 species (9 per water x 8 waters), 18 baits, 14 rods, 12 quests, 8 legendaries.
export const WATERS = [
  { name: "Lantern Pier", tag: "shallow", sky: ["#ffd9a0", "#ff9e7d"], sea: ["#2e8fb8", "#155e82"], deep: "#0d4260", accent: "#ffd166", bite: 1.15, rare: 0.8 },
  { name: "Reed Estuary", tag: "muddy", sky: ["#ffe8b3", "#b7d99a"], sea: ["#5da88a", "#2c6e5e"], deep: "#1c4a3e", accent: "#d9ed92", bite: 1.05, rare: 0.9 },
  { name: "Coral Shelf", tag: "bright", sky: ["#b8f1ff", "#7fd8e8"], sea: ["#25b8c7", "#14708c"], deep: "#0b4a63", accent: "#ff8fa3", bite: 1.0, rare: 1.1 },
  { name: "Kelp Cathedral", tag: "green dark", sky: ["#cdeac0", "#7fb069"], sea: ["#3d9970", "#17573f"], deep: "#0e3828", accent: "#f4e285", bite: 0.9, rare: 1.25 },
  { name: "Deep Drop", tag: "abyss", sky: ["#8ecae6", "#4361a8"], sea: ["#2b5ea8", "#122c5c"], deep: "#0a1c3d", accent: "#90e0ef", bite: 0.8, rare: 1.5 },
  { name: "Moon Dock", tag: "lamplit", sky: ["#2b2d5c", "#574b90"], sea: ["#33548f", "#16264d"], deep: "#0d1833", accent: "#ffe9a8", bite: 0.95, rare: 1.35 },
  { name: "Storm Breakwater", tag: "wild", sky: ["#cfd8dc", "#78909c"], sea: ["#4a7d9b", "#23455c"], deep: "#15303f", accent: "#ffffff", bite: 0.85, rare: 1.45 },
  { name: "Glass Lagoon", tag: "mirror", sky: ["#ffe5ec", "#ffc2d4"], sea: ["#7fd1d9", "#3a8ea5"], deep: "#256577", accent: "#fff3b0", bite: 1.1, rare: 1.2 },
];
// [name, tier 0 common..4 legendary, base kg, coins/kg, hue, body shape 0..5, favourite bait index]
const RAW = [
  // Lantern Pier
  ["Pier Sprat",0,.2,18,200,0,0],["Lantern Sardine",0,.3,22,45,0,1],["Bucket Bream",0,.8,30,35,1,2],["Rope Perch",1,1.2,44,150,1,3],["Copper Mullet",1,1.6,52,25,2,4],["Harbour Pike",2,3.4,78,130,3,5],["Gilded Mackerel",2,2.2,96,48,0,6],["Old Bell Bass",3,6.5,160,210,1,7],["Mother of Lanterns",4,18,420,50,4,8],
  // Reed Estuary
  ["Mud Minnow",0,.15,16,90,0,9],["Reed Dace",0,.4,24,110,0,10],["Silt Carp",0,1.4,34,40,1,11],["Fen Eel",1,1.8,58,140,5,12],["Marsh Tench",1,2.1,55,95,1,13],["Amber Catfish",2,5.2,84,35,5,14],["Heron's Regret",2,3.0,110,190,3,15],["Kingfisher Trout",3,4.2,190,195,2,16],["The Drowned Cartographer",4,22,460,160,5,17],
  // Coral Shelf
  ["Coral Goby",0,.2,40,350,0,2],["Parrot Wrasse",0,.6,64,170,1,3],["Sunset Anthias",1,.5,88,20,0,4],["Blue Tang Cousin",1,.9,92,215,1,5],["Spotted Grouper",2,4.8,120,15,1,6],["Ribbon Moray",2,3.6,140,280,5,7],["Glass Angelfish",3,1.7,240,300,4,8],["Crown Trigger",3,5.5,260,320,2,9],["Queen of the Shelf",4,16,520,330,4,10],
  // Kelp Cathedral
  ["Kelp Fry",0,.25,26,130,0,11],["Cathedral Codling",0,1.1,42,120,2,12],["Greenling Nun",1,1.5,66,140,3,13],["Stained-Glass Sole",1,1.9,98,260,4,14],["Bellrope Ling",2,4.4,105,100,5,15],["Abbot's Halibut",2,7.8,150,80,4,16],["Choir Shark Pup",3,6.0,230,200,3,17],["Vesper Ray",3,9.5,280,270,4,0],["The Sunken Organist",4,28,560,150,5,1],
  // Deep Drop
  ["Lanternfish Minor",0,.3,70,45,0,3],["Hatchetfish",0,.4,84,210,4,4],["Grenadier",1,1.6,110,230,5,5],["Cusk Eel",1,2.4,118,250,5,6],["Black Scabbard",2,5.0,170,240,3,7],["Abyssal Hake",2,6.2,185,220,2,8],["Mirror Dory",3,3.8,310,190,4,9],["Chimera of Bells",3,8.4,360,290,3,10],["Grandfather Pressure",4,42,720,230,2,11],
  // Moon Dock
  ["Moon Minnow",0,.2,36,220,0,12],["Lamplight Herring",0,.5,48,50,0,13],["Nightwatch Perch",1,1.3,76,240,1,14],["Silver Smelt",1,.7,90,200,0,15],["Mothfish",2,2.6,145,280,4,16],["Eclipse Eel",2,4.0,175,260,5,17],["Star Chart Ray",3,7.2,300,235,4,0],["Comet Koi",3,3.3,340,25,2,1],["The Moon's Ferryman",4,20,640,255,3,2],
  // Storm Breakwater
  ["Foam Sprat",0,.25,28,195,0,4],["Breaker Bass",0,1.8,58,205,1,5],["Gale Mackerel",1,2.0,82,180,0,6],["Thunder Mullet",1,2.8,95,215,2,7],["Wreck Conger",2,6.8,155,160,5,8],["Lightning Barracuda",2,5.6,210,55,3,9],["Storm Petrel Ray",3,8.8,290,225,4,10],["Ninth Wave Shark",3,14,380,205,3,11],["Admiral of the Gale",4,36,680,200,3,12],
  // Glass Lagoon
  ["Glass Minnow",0,.15,44,185,0,13],["Mirror Dace",0,.45,58,175,0,14],["Prism Perch",1,1.1,102,300,1,15],["Lagoon Koi",1,2.3,130,15,2,16],["Crystal Pike",2,3.9,190,190,3,17],["Opal Bream",2,2.7,205,310,1,0],["Refraction Ray",3,6.4,330,180,4,1],["Chandelier Jellyfish",3,4.6,350,320,4,2],["The Lagoon That Looks Back",4,24,700,175,4,3],
];
export const SPECIES = RAW.map((r, i) => ({
  id: i, name: r[0], tier: r[1], kg: r[2], price: r[3], hue: r[4], shape: r[5], bait: r[6],
  water: Math.floor(i / 9), legendary: r[1] === 4,
}));
export const TIERS = ["Common", "Uncommon", "Rare", "Epic", "LEGENDARY"];
export const BAITS = [
  ["Crumb Ball",4],["Harbour Worm",6],["Shrimp Bits",9],["Crab Paste",10],["Silver Spoon",14],
  ["Glow Grub",16],["Coral Fly",18],["Deep Squid",22],["Honey Dough",12],["Moth Wing",26],
  ["Golden Corn",30],["Bram's Mash",40],["Reed Snail",11],["Moon Midge",24],["Storm Sardine",28],
  ["Glass Shrimp",34],["Kelp Crab",20],["Comet Paste",55],
].map((b, i) => ({ id: i, name: b[0], price: b[1] }));
export const RODS = [
  ["Driftwood Stick",0,1.0],["Cane Harbour",120,1.15],["Bamboo Flex",260,1.3],["Fibreglass Wave",420,1.45],
  ["Carbon Pier Pro",650,1.65],["Reef Runner",820,1.85],["Kelp Cathedral Rod",1050,2.05],["Moonlight Silk",1150,2.2],
  ["Deep Winch Rod",1400,2.45],["Storm Breaker",1700,2.7],["Glass Lagoon Rod",2050,2.95],["Comet Tail",2500,3.25],
  ["Admiral's Lance",3200,3.6],["Tideledger Legend II",4200,4.1],
].map((r, i) => ({ id: i, name: r[0], price: r[1], power: r[2] }));
export const WEATHERS = [
  { name: "Golden Calm", bite: 1.1, rare: 1.0, note: "flat gold water" },
  { name: "Soft Rain", bite: 1.3, rare: 1.05, note: "rain rings everywhere" },
  { name: "Sea Mist", bite: 0.9, rare: 1.35, note: "shapes in the fog" },
  { name: "Fresh Breeze", bite: 1.0, rare: 1.1, note: "chop on the surface" },
  { name: "Storm Edge", bite: 0.75, rare: 1.6, note: "big fish move in" },
  { name: "Glass Morning", bite: 1.2, rare: 1.2, note: "mirror-calm lagoon light" },
];
export const TIDES = [
  { name: "High Tide", bite: 1.15, rare: 1.1 }, { name: "Ebb Tide", bite: 1.0, rare: 1.0 },
  { name: "Low Tide", bite: 0.85, rare: 1.25 }, { name: "Flood Tide", bite: 1.25, rare: 1.15 },
];
export const MOONS = ["New Moon","Waxing Crescent","First Quarter","Waxing Gibbous","Full Moon","Waning Gibbous","Last Quarter","Waning Crescent"];
export const PHASES = ["Dawn", "Noon", "Dusk", "Night"];
export const QUESTS = [
  ["Catch 25 fish in the season", 25, 180, "caught"], ["Catch 80 fish in the season", 80, 420, "caught"],
  ["Land a fish over 8 kg", 8, 220, "heaviest"], ["Land a fish over 20 kg", 20, 650, "heaviest"],
  ["Log 20 species", 20, 300, "species"], ["Log 45 species", 45, 800, "species"],
  ["Log all 72 species", 72, 2500, "species"], ["Earn 2,000 coins from sales", 2000, 350, "earned"],
  ["Earn 8,000 coins from sales", 8000, 1200, "earned"], ["Catch 5 Epic fish", 5, 700, "epic"],
  ["Catch a LEGENDARY", 1, 1500, "legendary"], ["Fish all 8 waters", 8, 500, "waters"],
].map((q, i) => ({ id: i, text: q[0], goal: q[1], reward: q[2], kind: q[3] }));
export const EVENTS = [
  "Gull Parliament: gulls judge every cast. Bite speed up.",
  "Golden Hour: rare fish rise for one phase.",
  "Market Rush: prices jump 40% at dusk.",
  "Festival Bell: the harbour-master remembers your best fish.",
  "Tide Turn: flood tide brings strangers from deep water.",
  "Lantern Lighting: Moon Dock glows; mothfish gather.",
  "Storm Edge: breakwater legends stir.",
  "Glass Calm: the lagoon shows every shadow.",
];
export const NPC = {
  name: "Captain Sef Arlowe",
  role: "harbour-master",
  lines: [
    "Fourteen days, Juno. The festival ledger does not forgive empty pages.",
    "I remember every fish worth remembering. Make me remember yours.",
    "Cast far when the tide floods. Shy fish keep shy hours.",
    "A rod is a promise. A bait is an argument. Win the argument.",
    "The lagoon looks back, they say. Fish it at glass morning.",
    "Sell at dusk, buy before the rush, sleep with a full logbook.",
  ],
};
export const TITLE = "Tideledger II: 72 Species, 8 Waters, 18 Baits, 14 Rods, 14-Day Season, 12 Quests";
