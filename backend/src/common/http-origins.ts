const LOCAL_DEV_ORIGINS = [
  'http://localhost:5005',
  'http://localhost:5000',
  'http://localhost:3000',
  'http://127.0.0.1:5005',
  'http://127.0.0.1:5000',
];

export function appCorsOrigins(): string[] {
  const fromEnv = [
    process.env.FRONTEND_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    ...(process.env.CORS_ORIGINS ?? '').split(','),
  ]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));

  const local =
    process.env.NODE_ENV === 'production' ? [] : LOCAL_DEV_ORIGINS;

  return [...new Set([...fromEnv, ...local])];
}

export function isAllowedOrigin(origin?: string): boolean {
  if (!origin) return true;
  return appCorsOrigins().includes(origin);
}
