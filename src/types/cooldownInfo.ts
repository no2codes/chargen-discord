export interface CooldownInfo {
  until: number; // timestamp
  streak: number; // how many cooldown escalations
  lastUsed: number; // timestamp of last command use
}
