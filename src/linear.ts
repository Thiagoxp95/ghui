// Extract a Linear ticket identifier (e.g. "ENG-4444") from arbitrary text such
// as a pull-request title. Linear team keys are uppercase letters; we require
// two or more so everyday tokens like "v-2" don't match. Returns the first
// occurrence, or null when the text carries no ticket reference.
const LINEAR_TICKET_PATTERN = /\b[A-Z]{2,}-\d+\b/

export const extractLinearTicketId = (text: string): string | null => text.match(LINEAR_TICKET_PATTERN)?.[0] ?? null
