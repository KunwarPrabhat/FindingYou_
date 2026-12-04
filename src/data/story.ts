import { ChapterId, DialogueLine } from '../types/game';

export interface ChapterMeta {
  id: ChapterId;
  title: string;
  quest: string;
  targetBerries: number;
}

export const CHAPTERS: Record<ChapterId, ChapterMeta> = {
  1: {
    id: 1,
    title: 'Chapter I — A boy with something to say',
    quest: 'Collect 5 strawberries & return to Nickkyy',
    targetBerries: 5,
  },
  2: {
    id: 2,
    title: 'Chapter II — The things I noticed',
    quest: 'Listen to Nickkyy under the blossom tree',
    targetBerries: 5,
  },
  3: {
    id: 3,
    title: 'Chapter III — Blossom Ridge',
    quest: 'Collect 10 strawberries in Blossom Ridge',
    targetBerries: 10,
  },
  4: {
    id: 4,
    title: 'Chapter IV — Forgotten Dimension',
    quest: 'Grab the Sword, beat the Demon & rescue Nickkyy!',
    targetBerries: 1,
  },
  5: {
    id: 5,
    title: 'Chapter V — Cherry Blossom Meadow',
    quest: 'Brave the spikes & collect 20 strawberries',
    targetBerries: 20,
  },
  6: {
    id: 6,
    title: 'Chapter VI — The Guardian of the Golden Berry',
    quest: 'Enter the portal & defeat the Elder Thorn-Fiend',
    targetBerries: 1,
  },
  7: {
    id: 7,
    title: 'Chapter VII — It was always you',
    quest: 'Give the Golden Berry to Nickkyy',
    targetBerries: 1,
  },
};

export function formatStoryText(text: string, playerName: string): string {
  const safeName = playerName.trim() || 'You';
  return text.replace(/\{\{PLAYER_NAME\}\}/g, safeName);
}

export const INTRO_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    text: "{{PLAYER_NAME}}! I have something to tell you... but I'm running a little low on strawberries.",
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    text: 'Could you gather 5 sweet strawberries from the meadow and bring them back to me?',
    emote: 'happy',
  },
];

// Page 1 in 4 parts
export const PAGE_1_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 1 • 1/4',
    text: 'Mmm, these are so sweet! Thank you, {{PLAYER_NAME}}. Now let me read you the first page of my letter...',
    emote: 'happy',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 1 • 2/4',
    text: 'Ever since you walked into my life, even the quietest afternoons feel like cherry blossoms in spring.',
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 1 • 3/4',
    text: 'I noticed the way your eyes light up at the smallest joys, and how your laugh makes every worry disappear.',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 1 • 4/4',
    text: "There's still more I want to say... Could you find 10 more strawberries? The path to Blossom Ridge just opened!",
    emote: 'excited',
  },
];

export const KIDNAP_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    text: '{{PLAYER_NAME}}!! A weird UFO just beamed me up—HELP!!',
    emote: 'scared',
  },
  {
    speaker: 'Narrator',
    text: 'Nickkyy was kidnapped into the Forgotten Dimension! Step into the dark portal to save him!',
  },
];

export const FORGOTTEN_INTRO_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    text: "{{PLAYER_NAME}}! I'm trapped up here in this hanging cage! Grab that glowing Sword on the ground!",
    emote: 'scared',
  },
  {
    speaker: 'Narrator',
    text: 'Pick up the Starlight Sword, defeat Malakor to get the Golden Key, and press the wall button to lower the cage!',
  },
];

export const RESCUE_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    text: 'You actually fought a giant demon for me?! You are incredible, {{PLAYER_NAME}}!',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: "Let's get out of this creepy place! Run through the portal with me to Cherry Blossom Meadow!",
    emote: 'happy',
  },
];

// Page 2 in 5 parts
export const PAGE_2_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 1/5',
    text: 'Back in the sunlight... and you even held onto all 10 strawberries! Here is the second page of my letter...',
    emote: 'happy',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 2/5',
    text: 'I feel safe whenever you are near, like coming home after a long journey under open skies.',
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 3/5',
    text: 'Every moment with you—even facing monsters together—becomes my favorite memory without trying.',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 4/5',
    text: 'You inspire me to be kinder, braver, and happier just by being wonderfully yourself.',
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 5/5',
    text: 'The deeper Cherry Blossom Meadow just opened! Watch out for thorns and collect 20 strawberries for the final page!',
    emote: 'excited',
  },
];

export const PORTAL_OPEN_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    text: "20 strawberries! Now there's one last thing I want to tell you. For that, I need the Golden Berry.",
    emote: 'blush',
  },
  {
    speaker: 'Narrator',
    text: 'The ground trembles... A radiant portal shimmers open beside the blossom tree!',
  },
  {
    speaker: 'Nickkyy',
    text: 'Your Starlight Sword is still with you. Be careful—the final guardian is truly formidable!',
    emote: 'heart',
  },
];

export const FINAL_BOSS_INTRO_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Narrator',
    text: 'Destroy the Healing Crystal in the top-right with your Sword first! Left-Click: Sword • F: Magic • Double-Space: Double Jump!',
  },
];

export const PROPOSAL_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    text: 'The Golden Berry... You crossed dimensions and conquered everything just for us, {{PLAYER_NAME}}.',
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    text: 'Look at the sky—it turned golden just for this moment. I wrote three pages, but they all mean one thing.',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: 'Through every meadow, every climb, and every storm... it was always you.',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: '{{PLAYER_NAME}}, will you be mine forever?',
    emote: 'heart',
  },
];
