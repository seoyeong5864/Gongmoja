const BADGE_NAME_COLOR_MAP: Record<string, { bg: string; text: string }> = {
  '빛의 매도자':      { bg: 'bg-amber-100',   text: 'text-amber-800' },
  '프로청약러':       { bg: 'bg-purple-100',  text: 'text-purple-800' },
  '청약 인증 완료':   { bg: 'bg-green-100',   text: 'text-green-800' },
  'MY data 연결':    { bg: 'bg-blue-100',    text: 'text-blue-800' },
}

const FALLBACK_PALETTE = [
  { bg: 'bg-emerald-100', text: 'text-emerald-800' },
  { bg: 'bg-orange-100',  text: 'text-orange-800' },
  { bg: 'bg-rose-100',    text: 'text-rose-800' },
  { bg: 'bg-violet-100',  text: 'text-violet-800' },
]

/** 뱃지 이름을 기반으로 색상을 반환합니다 */
export function getBadgeColorByName(name: string): { bg: string; text: string } {
  if (BADGE_NAME_COLOR_MAP[name]) return BADGE_NAME_COLOR_MAP[name]
  // 알 수 없는 뱃지는 이름 합산 해시로 팔레트에서 선택
  const idx = name.split('').reduce((s, c) => s + c.charCodeAt(0), 0) % FALLBACK_PALETTE.length
  return FALLBACK_PALETTE[idx]
}
