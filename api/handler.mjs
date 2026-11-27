import { app } from '../server/index.mjs';
import { restoreVercelApiPath } from '../server/vercel-routing.mjs';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(request, response) {
  restoreVercelApiPath(request);
  return new Promise((resolve) => {
    response.once('finish', resolve);
    response.once('close', resolve);
    app.emit('request', request, response);
  });
}
