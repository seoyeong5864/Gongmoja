export type NotificationTypeCode =
  | 'IPO_ALL'
  | 'IPO_WATCHLIST'
  | 'IPO_SUB_DAY'
  | 'IPO_LIST_DAY_BEFORE'
  | 'IPO_LIST_30MIN_BEFORE'
  | 'COMMENT'
  | 'MENTION'

export interface NotificationSettings {
  ipoAll: boolean
  ipoWatchlist: boolean
  ipoSubscriptionDay: boolean
  ipoListingDayBefore: boolean
  ipoListing30minBefore: boolean
  comment: boolean
  mention: boolean
  updatedAt: string
}

export type NotificationSettingsUpdate = Partial<Omit<NotificationSettings, 'updatedAt'>>

export interface NotificationItem {
  notificationId: number
  typeCode: NotificationTypeCode
  title: string
  content: string
  sentAt: string
  isRead: boolean
  sourceType: string | null
  sourceId: number | null
  actorMemberId: number | null
}
