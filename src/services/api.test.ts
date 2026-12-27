import MockAdapter from 'axios-mock-adapter';
import { createAPI } from './api';
import { dropToken, saveToken } from './token';

describe('Клиент API', () => {
  afterEach(() => localStorage.clear());

  it('Использует адрес сервера из ТЗ и таймаут пять секунд', () => {
    const api = createAPI();
    expect(api.defaults.baseURL).toBe('https://14.design.htmlacademy.pro/six-cities');
    expect(api.defaults.timeout).toBe(5000);
  });

  it('Передаёт актуальный токен в X-Token и убирает его после завершения сеанса', async () => {
    const api = createAPI();
    const adapter = new MockAdapter(api);
    adapter.onGet('/login').reply(200, {});
    localStorage.clear();
    await api.get('/login');
    expect(adapter.history.get[0].headers?.['X-Token']).toBeUndefined();
    saveToken('first-token');
    expect(localStorage.getItem('six-cities-token')).toBe('first-token');
    await api.get('/login');
    expect(adapter.history.get[1].headers?.['X-Token']).toBe('first-token');
    saveToken('new-token');
    await api.get('/login');
    expect(adapter.history.get[2].headers?.['X-Token']).toBe('new-token');
    dropToken();
    await api.get('/login');
    expect(adapter.history.get[3].headers?.['X-Token']).toBeUndefined();
    adapter.restore();
  });
});
