/**
 * A tiny mutable bridge between the DOM robot bubble and the 3D character.
 * Using a plain object keeps the two in sync without React re-renders.
 */
export const robotSignal = {
  /** true while the speech bubble is on screen. */
  talking: false,
  /** Timestamp (ms, performance clock) of the last new message. */
  lastSpokeAt: 0,
}
