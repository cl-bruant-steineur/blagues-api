import { FastifyRequest } from 'fastify';
import { ReplyGenericInterface } from 'fastify/types/reply';

export interface AuthPayload {
  user_id: string;
  token_version: number;
  created_at: string;
}

export interface TokenReply extends ReplyGenericInterface {
  token: string;
}

export type OptionalDisallowRequest = FastifyRequest<{
  Querystring: { disallow?: string[] };
}>;

export type JokeIdRequest = FastifyRequest<{
  Params: { id: string };
}>;

export type JokeTypeRequest = FastifyRequest<{
  Params: { type: string };
}>;

export type DashboardAuthLogin = FastifyRequest<{
  Body: { code: string };
}>;

export type DashboardAuthUser = FastifyRequest<{
  Headers: { Authorization: `Bearer ${string}` };
}>;

export type SearchRequest = FastifyRequest<{
  Querystring: { query: string[]; disallow?: string[] };
}>;
