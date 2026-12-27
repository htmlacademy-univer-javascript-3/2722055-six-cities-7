import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { CITIES } from '../../consts';
import { USER } from '../../test-utils/fixtures';
import { createApiStore, createPendingResponse, renderWithApi } from '../../test-utils/integration';
import LoginPage from './login-page';

describe('Взаимодействие с формой входа', () => {
  let environment: ReturnType<typeof createApiStore>;
  beforeEach(() => {
    localStorage.clear();
    environment = createApiStore();
  });
  afterEach(() => {
    environment.adapter.restore();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  function renderPage() {
    renderWithApi(<Routes><Route path="/login" element={<LoginPage />} /><Route path="/" element={<h1>Главная страница</h1>} /></Routes>, environment, '/login');
  }

  async function fillForm(password = 'password123') {
    await userEvent.type(screen.getByLabelText('E-mail'), USER.email);
    await userEvent.type(screen.getByLabelText('Password'), password);
  }

  it('Отправляет введённые данные и открывает главную страницу после входа', async () => {
    environment.adapter.onPost('/login').reply(200, { ...USER, token: 'test-token' });
    environment.adapter.onGet('/favorite').reply(200, []);
    renderPage();
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { name: 'Главная страница' })).toBeInTheDocument();
    expect(JSON.parse(environment.adapter.history.post[0].data as string)).toEqual({ email: USER.email, password: 'password123' });
    expect(environment.store.getState().user.user).toEqual(USER);
    await waitFor(() => expect(environment.store.getState().favorites.status).toBe('loaded'));
  });

  it.each(['   ', 'password', '123456', 'abc!@#', '123 !'])('Не отправляет невалидный пароль «%s» и показывает сообщение', async (password) => {
    renderPage();
    await fillForm(password);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Password must contain at least one letter and one digit.');
    expect(environment.adapter.history.post).toHaveLength(0);
  });

  it.each(CITIES)('Выбирает случайный город $title и открывает его предложения', async (city) => {
    vi.spyOn(Math, 'random').mockReturnValue((CITIES.indexOf(city) + 0.5) / CITIES.length);
    renderPage();
    const link = screen.getByRole('link', { name: city.title });
    await userEvent.type(screen.getByLabelText('E-mail'), 'guest@example.com');
    expect(link).toBeInTheDocument();
    await userEvent.click(link);
    expect(screen.getByRole('heading', { name: 'Главная страница' })).toBeInTheDocument();
    expect(environment.store.getState().offers.city).toEqual(city);
    expect(environment.adapter.history.post).toHaveLength(0);
  });

  it('Не отправляет форму с пустыми обязательными полями', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(environment.adapter.history.post).toHaveLength(0);
    expect(screen.getByLabelText('E-mail')).toBeInvalid();
  });

  it('При ошибке показывает ответ сервера и сохраняет введённые данные', async () => {
    environment.adapter.onPost('/login').reply(400, { message: 'Некорректные данные' });
    renderPage();
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Некорректные данные');
    expect(screen.getByLabelText('E-mail')).toHaveValue(USER.email);
    expect(screen.getByLabelText('Password')).toHaveValue('password123');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  });

  it('Блокирует повторную отправку до ответа сервера', async () => {
    const pending = createPendingResponse();
    environment.adapter.onPost('/login').reply(() => pending.response);
    renderPage();
    await fillForm();
    const button = screen.getByRole('button', { name: 'Sign in' });
    await userEvent.click(button);
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(environment.adapter.history.post).toHaveLength(1);
    await act(async () => {
      pending.resolve([500, {}]);
      await pending.response;
    });
    await screen.findByRole('alert');
    expect(button).toBeEnabled();
  });

  it('Открывает главную страницу при нажатии на логотип', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('link', { name: '6 cities logo' }));
    expect(screen.getByRole('heading', { name: 'Главная страница' })).toBeInTheDocument();
  });
});
