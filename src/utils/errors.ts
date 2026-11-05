import { ApiError } from '@/api/axios'

export interface ErrorResponse {
  detail: string
}

export function getErrorMessage(error: unknown, fallback: string = 'An error occurred'): string {
  if (error instanceof ApiError) {
    return (error.response?.data as ErrorResponse)?.detail || fallback
  }
  if (error instanceof Error) {
    return error.message
  }
  return fallback
}
