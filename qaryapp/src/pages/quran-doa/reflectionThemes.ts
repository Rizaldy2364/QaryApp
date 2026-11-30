export type ReflectionTheme =
  | 'dawn-mountains'
  | 'tranquil-arch'
  | 'morning-garden'
  | 'horizon-break'
  | 'starlit-peaks'
  | 'pure-stream'
  | 'fresh-sunlight'
  | 'golden-harvest'
  | 'wudhu-courtyard'
  | 'warm-lanterns'
  | 'calm-sea'
  | 'crescent-night'
  | 'serene-clouds'

export const REFLECTION_THEME_BY_ID: Record<string, ReflectionTheme> = {
  'verse-2-286': 'dawn-mountains',
  'verse-13-28': 'tranquil-arch',
  'verse-2-152': 'morning-garden',
  'verse-94-5': 'horizon-break',
  'verse-3-139': 'starlit-peaks',
  'doa-4': 'pure-stream',
  'doa-32': 'fresh-sunlight',
  'doa-5': 'golden-harvest',
  'doa-10': 'wudhu-courtyard',
  'doa-33': 'warm-lanterns',
  'wisdom-doa-30': 'calm-sea',
  'wisdom-doa-1': 'crescent-night',
  'wisdom-doa-21': 'serene-clouds',
}

export function getReflectionTheme(id: string): ReflectionTheme {
  return REFLECTION_THEME_BY_ID[id] ?? 'dawn-mountains'
}
