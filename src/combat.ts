export const worldScale = 0.2
export const skillDuration = 9
export const skillCooldown = 24
export const maxHp = 100

// The hit count includes the letter just typed. A failed first roll is final for that elite.
export function dropsSupply(enemy: { elite: boolean; n: number }, full: boolean) {
  if (enemy.elite) return enemy.n === 1 && Math.random() < 0.7
  return !full && Math.random() < 0.085
}

export function worldDelta(real: number, remaining: number) {
  const slow = Math.min(real, remaining)
  return slow * worldScale + (real - slow)
}

// Part of a flight may remain after the skill expires.
export function arrivalTime(left: number, remaining: number) {
  const slow = Math.min(left / worldScale, remaining)
  return slow + (left - slow * worldScale)
}
