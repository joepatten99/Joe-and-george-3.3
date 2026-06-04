import { CHARACTERS } from './game/constants'

const SESSION_KEY = 'jag_character'

/**
 * Returns the player's character for this session.
 * Randomly assigned on first visit, then persisted.
 */
export function getSessionCharacter() {
  if (typeof window === 'undefined') return CHARACTERS[0]

  let character = sessionStorage.getItem(SESSION_KEY)

  if (!character || !CHARACTERS.includes(character)) {
    character = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)]
    sessionStorage.setItem(SESSION_KEY, character)
  }

  return character
}

export function setSessionCharacter(character) {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(SESSION_KEY, character)
}
