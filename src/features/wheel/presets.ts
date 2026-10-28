/** Starter wheels; their names and options live in translations under `wheel.presets.<id>` */
export const PRESETS = [
  { id: 'yesno', emoji: '🤔' },
  { id: 'food', emoji: '🍜' },
  { id: 'who', emoji: '🙋' },
  { id: 'weekend', emoji: '🎈' },
  { id: 'dice', emoji: '🎲' },
] as const

export type PresetId = (typeof PRESETS)[number]['id']
