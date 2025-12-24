export interface UserProfile {
  discordId: bigint;
  username: string;
  updatedAt: Date;
}

export interface UserProfileInput {
  discordId: string;
  username: string;
}
