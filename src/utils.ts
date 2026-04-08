import dayjs from 'dayjs';
import { Snowflake } from 'discord-api-types/v9';
import jwt from 'jsonwebtoken';

export function random<Type = unknown>(items: Type[]): Type {
  return items[Math.floor(Math.random() * items.length)];
}

export const generateAPIToken = (userId: Snowflake, tokenVersion: number): string =>
  jwt.sign(
    {
      user_id: userId,
      token_version: tokenVersion,
      created_at: dayjs().format()
    },
    process.env.JWT_TOKEN!
  );
