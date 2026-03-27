export const portfolioKeys = {
  all: ['portfolio'] as const,
  report: () => [...portfolioKeys.all, 'report'] as const,
  owned: () => [...portfolioKeys.all, 'owned'] as const,
  realized: () => [...portfolioKeys.all, 'realized'] as const,
  history: () => [...portfolioKeys.all, 'history'] as const,
}

export const ipoKeys = {
  all: ['ipo'] as const,
  weekly: () => [...ipoKeys.all, 'weekly'] as const,
  monthly: (year: number, month: number) => [...ipoKeys.all, 'monthly', year, month] as const,
  detail: (id: number) => [...ipoKeys.all, 'detail', id] as const,
  header: (id: number) => [...ipoKeys.all, 'header', id] as const,
  overview: (id: number) => [...ipoKeys.all, 'overview', id] as const,
  analysis: (id: number) => [...ipoKeys.all, 'analysis', id] as const,
  news: (id: number) => [...ipoKeys.all, 'news', id] as const,
}

export const notificationKeys = {
  all: ['notification'] as const,
  settings: () => [...notificationKeys.all, 'settings'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
}

export const badgeKeys = {
  all: ['badge'] as const,
  list: () => [...badgeKeys.all, 'list'] as const,
}

export const memberKeys = {
  all: ['member'] as const,
  name: () => [...memberKeys.all, 'name'] as const,
}

export const bookmarkKeys = {
  all: ['bookmark'] as const,
  list: () => [...bookmarkKeys.all, 'list'] as const,
}

export const newsKeys = {
  all: ['news'] as const,
  list: () => [...newsKeys.all, 'list'] as const,
}
