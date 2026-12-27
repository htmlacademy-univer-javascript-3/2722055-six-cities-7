const AUTH_TOKEN_KEY = 'six-cities-token';

export const getToken = (): string => {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) ?? '';
  } catch {
    return '';
  }
};

export const saveToken = (token: string): void => {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const dropToken = (): void => {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Недоступное хранилище не должно прерывать завершение сеанса.
  }
};
