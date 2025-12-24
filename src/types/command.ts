export interface ChargenCommandInput {
  id: number;
  interactionId: bigint;
  userId: bigint;
  username: string;
  commandName: string;
  options: any; //json
  createdAt: Date;
}

export interface CreateChargenCommandInput {
  interactionId: bigint;
  userId: bigint;
  username: string;
  commandName: string;
  options: any; //json
}
