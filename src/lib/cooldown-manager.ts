import { ChatInputCommandInteraction } from "discord.js";
import type { CooldownInfo } from "../types/cooldownInfo.ts";

export class CooldownManager {
  private map = new Map<string, CooldownInfo>();

  constructor(
    private boosterGuildId: string, // guild where booster cooldown applies
    private boosterCooldownMs = 10_000, // 10 sec
    private baseCooldown = 25_000,
    private tier2Cooldown = 45_000,
    private tier3Cooldown = 60_000,
    private streakResetMs = 3 * 60_000 // 3 min to reset streak
  ) {}

  /** Check if user is currently in cooldown */
  getRemainingMs(userId: string): number {
    const cd = this.map.get(userId);
    if (!cd) return 0;

    const now = Date.now();
    return cd.until > now ? cd.until - now : 0;
  }

  /** Determine cooldown duration based on booster status + streak logic */
  async getCooldownDuration(
    interaction: ChatInputCommandInteraction
  ): Promise<number> {
    const userId = interaction.user.id;

    // --- Boosters get the flat 10s cooldown ---
    const guild = interaction.client.guilds.cache.get(this.boosterGuildId);
    if (guild) {
      const member = await guild.members.fetch(userId).catch(() => null);
      if (member && member.premiumSince) {
        return this.boosterCooldownMs;
      }
    }

    // --- Regular users: streak escalation ---
    const now = Date.now();
    const cd = this.map.get(userId);

    if (!cd) {
      return this.baseCooldown; // first usage
    }

    // Reset streak if command not used within X minutes
    if (now - cd.lastUsed > this.streakResetMs) {
      cd.streak = 0;
    }

    if (cd.streak === 0) return this.baseCooldown;
    if (cd.streak === 1) return this.tier2Cooldown;

    return this.tier3Cooldown; // streak >= 2
  }

  /** Save cooldown after successful execution */
  applyCooldown(userId: string, durationMs: number) {
    const now = Date.now();
    const existing = this.map.get(userId);

    if (!existing) {
      this.map.set(userId, {
        until: now + durationMs,
        streak: 0,
        lastUsed: now,
      });
      return;
    }

    // Increase streak if cooldown triggered twice in a row
    existing.streak++;
    existing.until = now + durationMs;
    existing.lastUsed = now;

    this.map.set(userId, existing);
  }
}
