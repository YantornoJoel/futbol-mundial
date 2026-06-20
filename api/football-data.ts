const FOOTBALL_DATA_ORIGIN = 'https://api.football-data.org';
const FOOTBALL_DATA_V4_BASE_URL = `${FOOTBALL_DATA_ORIGIN}/v4`;
const WORLD_CUP_SEASON = '2026';

type QueryValue = string | string[] | undefined;

type ServerlessRequest = {
  method?: string;
  url?: string;
  headers?: {
    host?: QueryValue;
  };
  query?: Record<string, QueryValue>;
};

type ServerlessResponse = {
  status?: (statusCode: number) => ServerlessResponse;
  json?: (body: unknown) => void;
  send?: (body: string) => void;
  end?: (body?: string) => void;
  setHeader: (name: string, value: string | string[]) => void;
  statusCode?: number;
};

type SafePathResult =
  | {
      ok: true;
      path: string;
      pathname: string;
    }
  | {
      ok: false;
      message: string;
    };

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  setSecurityHeaders(res);

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendJson(res, 405, { error: 'Metodo no permitido.' });
    return;
  }

  const token = process.env.FOOTBALL_DATA_TOKEN;
  if (!token) {
    sendJson(res, 500, { error: 'FOOTBALL_DATA_TOKEN no esta configurado en el servidor.' });
    return;
  }

  const requestedPath = getSinglePathQueryParam(req);
  if (!requestedPath) {
    sendJson(res, 400, { error: 'Falta el query param path.' });
    return;
  }

  const safePath = getSafeFootballDataPath(requestedPath);
  if (!safePath.ok) {
    sendJson(res, 400, { error: safePath.message });
    return;
  }

  try {
    const upstreamResponse = await fetch(`${FOOTBALL_DATA_V4_BASE_URL}${safePath.path}`, {
      headers: {
        Accept: 'application/json',
        'X-Auth-Token': token,
      },
    });

    const body = req.method === 'HEAD' ? '' : await upstreamResponse.text();
    const contentType = upstreamResponse.headers.get('content-type') ?? 'application/json; charset=utf-8';

    res.setHeader('Content-Type', isJsonContentType(contentType) ? contentType : 'text/plain; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      upstreamResponse.ok ? getCacheControlForPath(safePath.pathname) : 'no-store',
    );

    sendText(res, upstreamResponse.status, body);
  } catch {
    sendJson(res, 502, { error: 'No se pudo consultar football-data.org.' });
  }
}

function getSinglePathQueryParam(req: ServerlessRequest): string | null {
  const host = Array.isArray(req.headers?.host) ? req.headers?.host[0] : req.headers?.host;
  const requestUrl = new URL(req.url ?? '/', `https://${host ?? 'localhost'}`);
  const values = requestUrl.searchParams.getAll('path');

  if (values.length === 1) return values[0];

  const queryPath = req.query?.path;
  if (typeof queryPath === 'string') return queryPath;
  if (Array.isArray(queryPath) && queryPath.length === 1) return queryPath[0] ?? null;

  return null;
}

function getSafeFootballDataPath(rawPath: string): SafePathResult {
  if (!rawPath.trim()) return { ok: false, message: 'El query param path no puede estar vacio.' };
  if (rawPath.length > 180) return { ok: false, message: 'El path solicitado es demasiado largo.' };
  if (!rawPath.startsWith('/') || rawPath.startsWith('//')) {
    return { ok: false, message: 'El path debe ser relativo a football-data.org v4.' };
  }
  if (rawPath.includes('\\') || rawPath.includes('..') || rawPath.includes('#')) {
    return { ok: false, message: 'El path solicitado no es seguro.' };
  }

  const targetUrl = new URL(rawPath, FOOTBALL_DATA_ORIGIN);
  if (targetUrl.origin !== FOOTBALL_DATA_ORIGIN) {
    return { ok: false, message: 'El path debe apuntar a football-data.org.' };
  }

  const { pathname, searchParams } = targetUrl;
  if (!isAllowedPathname(pathname)) {
    return { ok: false, message: 'Endpoint de football-data.org no permitido para esta app.' };
  }

  const queryValidation = validateQueryString(pathname, searchParams);
  if (!queryValidation.ok) return queryValidation;

  return {
    ok: true,
    path: `${pathname}${targetUrl.search}`,
    pathname,
  };
}

function isAllowedPathname(pathname: string): boolean {
  return (
    pathname === '/competitions/WC' ||
    pathname === '/competitions/WC/matches' ||
    pathname === '/competitions/WC/teams' ||
    pathname === '/competitions/WC/scorers' ||
    /^\/matches\/[1-9]\d*$/.test(pathname)
  );
}

function validateQueryString(pathname: string, searchParams: URLSearchParams): SafePathResult {
  const keys = Array.from(new Set(searchParams.keys()));
  if (keys.length === 0) return { ok: true, path: pathname, pathname };

  const acceptsSeason =
    pathname === '/competitions/WC/matches' ||
    pathname === '/competitions/WC/teams' ||
    pathname === '/competitions/WC/scorers';

  const seasons = searchParams.getAll('season');
  if (!acceptsSeason || keys.length !== 1 || seasons.length !== 1 || seasons[0] !== WORLD_CUP_SEASON) {
    return { ok: false, message: 'Querystring no permitida para este endpoint.' };
  }

  return { ok: true, path: pathname, pathname };
}

function getCacheControlForPath(pathname: string): string {
  if (/^\/matches\/[1-9]\d*$/.test(pathname)) {
    return 's-maxage=60, stale-while-revalidate=120';
  }

  if (pathname === '/competitions/WC/scorers') {
    return 's-maxage=300, stale-while-revalidate=600';
  }

  return 's-maxage=3600, stale-while-revalidate=86400';
}

function isJsonContentType(contentType: string): boolean {
  return contentType.toLocaleLowerCase('en-US').includes('application/json');
}

function setSecurityHeaders(res: ServerlessResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

function sendJson(res: ServerlessResponse, statusCode: number, body: unknown) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  sendText(res, statusCode, JSON.stringify(body));
}

function sendText(res: ServerlessResponse, statusCode: number, body: string) {
  const response = typeof res.status === 'function' ? res.status(statusCode) : res;
  response.statusCode = statusCode;

  if (typeof response.send === 'function') {
    response.send(body);
    return;
  }

  response.end?.(body);
}
