/** GET /users/badges */
export interface BadgeItem {
  badgeId: number
  code: string
  name: string
  description: string
  iconUrl: string
  isEarned: boolean
  isActive: boolean
}
