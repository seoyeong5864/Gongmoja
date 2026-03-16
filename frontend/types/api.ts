export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  page: number
  size: number
  hasNext: boolean
}

export interface ApiError {
  message: string
  status: number
  timestamp: string
}

export interface ApiResponse<T> {
  data: T
  message: string
  status: number
}
