let _token: string | null = null;

export function setClerkToken(token: string | null) {
  _token = token;
}

export function getClerkToken(): string | null {
  return _token;
}
