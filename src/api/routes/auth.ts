import { FastifyInstance, FastifyReply } from 'fastify';
import { generateAPIToken } from '../../utils';
import prisma from '../../prisma';
import got from 'got';
import { APIUser, OAuth2Routes, RESTPostOAuth2AccessTokenResult } from 'discord-api-types/v9';
import { DashboardAuthLogin, DashboardAuthUser, TokenReply } from '../types';

export default async (fastify: FastifyInstance): Promise<void> => {
  fastify.route({
    url: '/auth/user',
    method: 'GET',
    handler: async (req: DashboardAuthUser, res) => {
      try {
        const discordUser = await got('https://discord.com/api/v10/users/@me', {
          headers: {
            Authorization: req.headers.authorization
          }
        }).json<APIUser>();
        const user = await prisma.user.findUnique({
          select: { user_id: true },
          where: { user_id: discordUser.id }
        });
        if (!user) {
          return res.code(404).send({ error: 'User not found' });
        }
        return res.code(200).send({
          id: discordUser.id,
          username: discordUser.username,
          avatar: discordUser.avatar
        });
      } catch (error) {
        console.error(error);
        return res.code(401).send({ error });
      }
    }
  });

  fastify.route({
    url: '/auth/token',
    method: 'POST',
    handler: async (req: DashboardAuthLogin, res: FastifyReply) => {
      const authData = await got
        .post(OAuth2Routes.tokenURL, {
          form: req.body
        })
        .json<RESTPostOAuth2AccessTokenResult>();

      const discordUser = await got('https://discord.com/api/v10/users/@me', {
        headers: {
          Authorization: `Bearer ${authData.access_token}`
        }
      }).json<APIUser>();

      await prisma.user.upsert({
        create: {
          user_id: discordUser.id,
          user_name: discordUser.username,
          user_avatar: discordUser.avatar ?? '',
          user_token: authData.access_token,
          user_token_refresh: authData.refresh_token,
          token_version: 1
        },
        update: {
          user_name: discordUser.username,
          user_token: authData.access_token,
          user_token_refresh: authData.refresh_token
        },
        where: { user_id: discordUser.id }
      });

      return res.code(200).send(authData);
    }
  });

  fastify.route({
    url: '/token',
    method: 'POST',
    handler: async (req: DashboardAuthUser, res: FastifyReply) => {
      try {
        const authorization = req.headers.authorization;
        if (!authorization) {
          return res.code(401).send({ error: 'Authorization header is required' });
        }

        const discordUser = await got('https://discord.com/api/v10/users/@me', {
          headers: {
            Authorization: authorization
          }
        }).json<APIUser>();

        const user = await prisma.user.upsert({
          create: {
            user_id: discordUser.id,
            user_name: discordUser.username,
            user_avatar: discordUser.avatar ?? '',
            user_token: authorization,
            user_token_refresh: '',
            token_version: 2
          },
          update: {
            user_name: discordUser.username,
            user_avatar: discordUser.avatar ?? '',
            token_version: {
              increment: 1
            }
          },
          where: { user_id: discordUser.id },
          select: {
            user_id: true,
            token_version: true
          }
        });

        const token = generateAPIToken(user.user_id, user.token_version);
        const data: TokenReply = {
          token
        };

        return res.code(200).send(data);
      } catch (error) {
        console.error(error);
        return res.code(401).send({ error });
      }
    }
  });
};
