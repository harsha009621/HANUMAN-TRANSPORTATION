import { app } from '../server/index.mjs';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(request, response) {
  return new Promise((resolve) => {
    response.once('finish', resolve);
    response.once('close', resolve);
    app.emit('request', request, response);
  });
}
