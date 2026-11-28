/**
 * ROBOT COMPANION — MESSAGE POOL
 * ------------------------------------------------------------------
 * The little translator robot occasionally thinks out loud in a speech
 * bubble. Everything it can say lives here: edit, remove or extend the
 * list freely. No audio, no speech synthesis — text only.
 *
 * `mood` only groups the messages so it is easy to rebalance how often
 * each kind of thought appears.
 */

export const robotMessages = [
  // Missing home / family
  { id: 'home-1', mood: 'home', text: 'I miss my home.' },
  { id: 'home-2', mood: 'home', text: 'I miss Mom and Dad.' },
  { id: 'home-3', mood: 'home', text: 'Sometimes, I just want to go home.' },
  { id: 'home-4', mood: 'home', text: 'Home feels so far away.' },

  // Crush / tender feelings
  { id: 'crush-1', mood: 'crush', text: 'Crush လေးကို လွမ်းလိုက်တာ 🥺' },
  { id: 'crush-2', mood: 'crush', text: '你好吗?' },
  { id: 'crush-3', mood: 'crush', text: 'Crush လေးရယ် အဖြေပေးပါတော့ 🥺' },
  { id: 'crush-4', mood: 'crush', text: 'I wonder if she thinks about me too.' },
  { id: 'crush-5', mood: 'crush', text: 'JieJie လေးကို လွမ်းလိုက်တာ (M.E.Z)' },
  { id: 'crush-6', mood: 'crush', text: 'Some feelings are difficult to explain.' },

  // Daily life / small emotions
  { id: 'life-1', mood: 'life', text: 'ဒီနေ့တော့ ချမ်းလိုက်တာ စောစောအိပ်မှရမယ်.' },
  { id: 'life-2', mood: 'life', text: 'အပြင်သွားရင် ဂရုစိုက်သွားနော်.' },
  { id: 'life-3', mood: 'life', text: 'I hope tomorrow will be a better day.' },
  { id: 'life-4', mood: 'life', text: 'Sometimes, being alone feels peaceful.' },
  { id: 'life-5', mood: 'life', text: "I wish someone would ask if I'm okay." },
  { id: 'life-6', mood: 'life', text: 'Take care of yourself today.' },
]

/** How long the bubble waits before it starts talking, in milliseconds. */
export const robotTiming = {
  firstDelay: [5200, 8600],
  idleDelay: [9000, 17000],
  idleDelayReduced: [15000, 24000],
  typing: [900, 1500],
  hold: [4800, 7000],
  holdReduced: [6000, 8000],
  fade: 520,
  /** Chance that a message is preceded by the three-dot typing pulse. */
  typingChance: 0.6,
  /** Chance that the text types itself out instead of appearing at once. */
  revealChance: 0.45,
}
