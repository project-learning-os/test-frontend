import { routes, type VercelConfig } from '@vercel/config/v1';

const apiUrl = process.env.API_BASE_URL;
if (!apiUrl) throw new Error('API_BASE_URL is not set');

export const config: VercelConfig = {
  rewrites: [
    routes.rewrite('/api/(.*)', `${apiUrl}/$1`),
    routes.rewrite('/(.*)', '/index.html'),
  ],
};