import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// The CMS stores units with or without a leading slash ("/Stunde", "Stunde").
export function perUnit(unit?: string | null) {
  const name = unit?.replace(/^[\s/]+/, "").trim()
  return name ? `/ ${name}` : ""
}
