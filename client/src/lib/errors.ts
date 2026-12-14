import { ApiError } from './api'

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Une erreur est survenue. Merci de réessayer.'
}

export function errorFields(error: unknown): Record<string, string> {
  if (error instanceof ApiError && error.fields) return error.fields
  return {}
}
