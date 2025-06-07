import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export class ValidationError extends Error {
  constructor(public errors: Record<string, string[] | undefined>) {
    super()
  }
}

export class Response<T> {
  constructor(public error: boolean, public body: T) {}
}
