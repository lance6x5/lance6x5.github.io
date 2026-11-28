// App catalogue for the homepage. Add a new app here and it appears on the page.
// id = GitHub repo name (also the Pages path), icon = file in icons/ (.svg assumed unless an extension is given), color = brand colour.
// issuesHere: true = the app's repo has no issue forms, so feedback goes to this homepage repo instead.
window.SITE = { owner: 'lance6x5', studio: 'Silverlight DevTech', version: '1.7.0' };

window.APPS = [
  { id: 'pto-planner', name: 'Bridgewise', icon: 'bridgewise', color: '#0f766e', cat: 'Work',
    tagline: 'Bridge the gaps. Maximize your time off.',
    blurb: 'Plans PTO around weekends and holidays to squeeze out the longest breaks, then exports them to your calendar.' },
  { id: 'meeting-cost-timer', name: 'Burnrate', icon: 'burnrate', color: '#c2410c', cat: 'Work',
    tagline: 'Every minute has a price tag.',
    blurb: 'A live, screen-shareable ticker showing what a meeting costs in real time.' },
  { id: 'org-span-visualizer', name: 'Spanscope', icon: 'spanscope', color: '#5b3fd6', cat: 'Work',
    tagline: 'See every span of control at a glance.',
    blurb: 'Drop in an org roster CSV for an interactive chart that flags spans too wide or too narrow. Your file never leaves the browser.' },
  { id: 'prompt-library', name: 'Promptvault', icon: 'promptvault', color: '#7c3aed', cat: 'AI',
    tagline: 'Your best prompts, kept and ready.',
    blurb: 'Save, tag, search and reuse AI prompts with {{variables}}, version history, and optional bring-your-own-key "Run with AI".' },
  { id: 'diy-calc-suite', name: 'Measure Twice', icon: 'measure-twice', color: '#1b4f8a', cat: 'Home',
    tagline: 'Cut once. Buy right.',
    blurb: 'Paint, deck, concrete, drywall, flooring and mulch estimators that build a printable shopping list.' },
  { id: 'home-maintenance-tracker', name: 'Hearthkeep', icon: 'hearthkeep', color: '#3b5b8f', cat: 'Home',
    tagline: 'Home care, season by season.',
    blurb: 'Tracks recurring home maintenance, nudges you when it is due, and exports schedules to your calendar.' },
  { id: 'road-trip-packer', name: 'Trunkful', icon: 'trunkful', color: '#ea580c', cat: 'Family',
    tagline: 'Every bag, every traveler, one checklist.',
    blurb: 'Packing lists from trip templates with a section per traveler, shareable by link with no account.' },
  { id: 'chore-board', name: 'Chore Champs', icon: 'chore-champs', color: '#2f5bea', cat: 'Family',
    tagline: 'Little helpers, big wins.',
    blurb: 'A family chore and allowance board: kids earn points, a parent PIN approves completions and rewards.' },
  { id: 'orbit-sim', name: 'Gravitas', icon: 'gravitas', color: '#6d5dfc', cat: 'Learn',
    tagline: 'A gravity sandbox where every body attracts.',
    blurb: 'Fling planets, build orbits and learn how N-body physics simulations work, with the maths explained.' },
  { id: 'private-file-toolkit', name: 'Fileward', icon: 'fileward', color: '#be123c', cat: 'Tools',
    tagline: 'Your files stay yours.',
    blurb: 'Merge, split, reorder and truly redact PDFs; compress, convert and resize images; HEIC to JPG; strip photo metadata. All on your device, never uploaded.' },
  { id: 'year-in-review', name: 'Yearglow', icon: 'yearglow', color: '#be185d', cat: 'Creative',
    tagline: 'Your year, in one bright card.',
    blurb: 'Make a polished year-in-review card for fitness, reading, travel, family or career stats. Download or share it; nothing is uploaded.' },
  { id: 'zenith', name: 'Zenith', icon: 'zenith', color: '#3987e5', cat: 'Fitness', issuesHere: true,
    tagline: 'Zero to Zenith.',
    blurb: 'A 2-year calisthenics program from your first push-up to front levers, with adaptive progression, a hands-free player and animated demos. Profiles for a shared screen.' },
  { id: 'aurora-wled-web', name: 'R²z Aurora WLED', icon: 'aurora-wled.png', color: '#22d3ee', cat: 'Home', issuesHere: true,
    tagline: 'Your WLED lights, straight from the browser.',
    blurb: 'Control, group and set scenes for WLED lights on your Wi-Fi with no hub to install. Needs Chrome or Edge 142+ on the same network.' },
  { id: 'Lazarus7', name: 'Lazarus7', icon: 'lazarus7', color: '#e23b1a', cat: 'Tools',
    tagline: 'Raise your 7-inch HP tablet from the dead.',
    blurb: 'A guided recovery wizard for the HP Stream 7: diagnose in the browser, back up and restore Windows 8.1, or deploy Debian. Not affiliated with HP Inc.' },
];

window.appUrl = (a) => `https://${SITE.owner}.github.io/${a.id}/`;
window.repoUrl = (a) => `https://github.com/${SITE.owner}/${a.id}`;
