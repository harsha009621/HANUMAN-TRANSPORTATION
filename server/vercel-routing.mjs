export function restoreVercelApiPath(request) {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  const apiPath = url.searchParams.get('__api_path');
  if (!apiPath || !apiPath.startsWith('/api/')) return;
  url.searchParams.delete('__api_path');
  request.url = `${apiPath.replace(/\/+$/, '')}${url.search}`;
}
