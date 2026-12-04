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

// Page 1 in 5 parts
export const PAGE_1_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 1 • 1/5',
    text: 'Mmm, these are so sweet! Thank you, {{PLAYER_NAME}}. Now let me read you the first page of my letter...',
    emote: 'happy',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 1 • 2/5',
    text: 'Ever since I met you, I forgot what loneliness felt like and Your presence made even the most ordinary days feel special.',
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 1 • 3/5',
    text: 'And somehow, the world felt a little warmer, a little kinder, and a lot more beautiful with you in it.',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 1 • 4/5',
    text: "Even though we're so far apart, You came to save me here in my world",
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 1 • 5/5',
    text: "There's still more I want to say... but for that I'll be needing 10 more strawberries. The path to Blossom Ridge just opened!, will you bring it to me?",
    emote: 'excited',
  },
];

export const KIDNAP_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    text: '{{PLAYER_NAME}}!! A weird UFO just beamed me, HELP!!',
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
    text: "{{PLAYER_NAME}}! I'm trapped up here in this hanging cage! Grab that glowing Sword on the ground and fight this monster.",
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
    text: 'Omgggg you fought a deamon for me, I am so proud of you {{PLAYER_NAME}}!',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: "Let's get out of this creepy place! Run through the portal with me to Cherry Blossom Meadow!",
    emote: 'happy',
  },
];

// Page 2 in 6 parts
export const PAGE_2_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 1/6',
    text: 'Back in the sunlight... and you even held onto all 10 strawberries! Here is the second page of my letter...',
    emote: 'happy',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 2/6',
    text: 'I have been feeling this for a while now, You make me feel really safe and I really like how I can put my guard down when I am with you',
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 3/6',
    text: "You never run away form uncomfortable conversations and that's one of the many special things about you.",
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 4/6',
    text: 'Every moment with you even facing monsters together becomes my favorite memory without even trying.',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 5/6',
    text: 'You inspire me to be kinder, and an emotionally mature human',
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 2 • 6/6',
    text: "There's a lot I wanna say but I am running low on strawberries can you get me another 20 of them? pleaseeee?? wath out for the blobs they will hurt you!!",
    emote: 'excited',
  },
];

// Page 3 (5 parts)
export const PORTAL_OPEN_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 3 • 1/5',
    text: 'Thank you so muchh for the strawberries {{PLAYER_NAME}}, here is the third page of my letter',
    emote: 'happy',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 3 • 2/5',
    text: "I have always been someone who struggles with remembering things and I genuienly don't kwow how I remember every tiny bit about you and the things we did together",
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 3 • 3/5',
    text: "And that surprises me a lot, but that is something I feel comfortable doing because it's you.",
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 3 • 4/5',
    text: "I don't know if you realise but I care for you a lot and I consider you really close to me like a lottt....",
    emote: 'blush',
  },
  {
    speaker: 'Nickkyy',
    partLabel: 'Page 3 • 5/5',
    text: 'And there is something I always wanted to say but I am afraid I need something form you..',
    emote: 'blush',
  },
];

// Phase 7: Golden Portal Opens (plays right after portal appears!)
export const GOLDEN_PORTAL_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Nickkyy',
    text: 'I need the Golden Berry, You will find it after defeating the Elder Guardian !!',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: 'Your Starlight Sword is still with you. Be careful the final guardian is truly formidable!',
    emote: 'excited',
  },
  {
    speaker: 'Nickkyy',
    text: 'I will be waiting for you.',
    emote: 'blush',
  },
];

export const FINAL_BOSS_INTRO_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Narrator',
    text: 'Destroy the Healing Crystals with your Sword first! Left-Click: Sword • F: Magic • Double-Space: Double Jump!',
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
    text: 'Look at the sky, it turned golden just for this moment. I wrote three pages, but they all mean one thing.',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: 'Through everything we have been and and everything we are about to be in I want to be with you',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: 'I want to be there for you whenever you need me. I want to be a part of your happiest moments and hold your hand through your darkest times.',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: '{{PLAYER_NAME}}',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: 'I Love You',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: 'Would you give me the privilege of loving you, not just from a distance, but by your side?',
    emote: 'heart',
  },
  {
    speaker: 'Nickkyy',
    text: 'Will You be my girlfriend ?',
    emote: 'heart',
  },
];
