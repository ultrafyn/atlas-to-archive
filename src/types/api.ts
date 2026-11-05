export interface ErrorResponse {
  detail: string
}

export interface ApiResponse<T> {
  data: T
  status: number
}
