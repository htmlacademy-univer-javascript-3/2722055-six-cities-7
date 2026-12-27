import { dropToken, getToken, saveToken } from './token';

describe('Хранение токена', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('Сохраняет, читает и удаляет токен с ключом из ТЗ', () => {
    expect(getToken()).toBe('');
    saveToken('test-token');
    expect(localStorage.getItem('six-cities-token')).toBe('test-token');
    expect(getToken()).toBe('test-token');
    dropToken();
    expect(getToken()).toBe('');
  });

  it('Возвращает пустой токен, если браузер запрещает доступ к хранилищу', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Storage is unavailable', 'SecurityError');
    });
    expect(getToken()).toBe('');
    expect(() => dropToken()).not.toThrow();
  });

  it('Обрабатывает ошибки чтения и удаления токена', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage is unavailable', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('Storage is unavailable', 'SecurityError');
    });
    expect(getToken()).toBe('');
    expect(() => dropToken()).not.toThrow();
  });
});
