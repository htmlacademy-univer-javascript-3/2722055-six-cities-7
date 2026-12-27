import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { AuthorizationStatus } from '../../consts';
import { requireAuthorization } from '../../store/action';
import { NEARBY_OFFER, OFFER, OFFER_DETAILS, OFFER_PAGE_DATA, REVIEW } from '../../test-utils/fixtures';
import { createApiStore, createPendingResponse, renderWithApi } from '../../test-utils/integration';
import type { OfferPageData, Point } from '../../types';
import OfferPage from './offer-page';

type MapStubPoint = Point & { id: string };

type MapStubProps = {
  points: MapStubPoint[];
  activeOfferId?: string | null;
};

vi.mock('../../entities/map/ui', () => {
  function MapStub({ points, activeOfferId }: MapStubProps) {
    return <div data-testid="map" data-points={points.map((point) => point.id).join(',')} data-active={activeOfferId} />;
  }
  return { default: MapStub };
});

describe('Страница предложения', () => {
  let environment: ReturnType<typeof createApiStore>;
  beforeEach(() => {
    localStorage.clear();
    environment = createApiStore();
  });
  afterEach(() => {
    environment.adapter.restore();
    localStorage.clear();
  });

  function mockOffer(id = OFFER.id, data: OfferPageData = OFFER_PAGE_DATA) {
    environment.adapter.onGet(`/offers/${id}`).reply(200, data.offer);
    environment.adapter.onGet(`/offers/${id}/nearby`).reply(200, data.nearbyOffers);
    environment.adapter.onGet(`/comments/${id}`).reply(200, data.reviews);
  }

  function renderPage() {
    return renderWithApi(
      <Routes>
        <Route path="/offer/:id" element={<OfferPage />} />
        <Route path="/404" element={<h1>Страница 404</h1>} />
        <Route path="/" element={<h1>Главная страница</h1>} />
      </Routes>, environment, `/offer/${OFFER.id}`,
    );
  }

  it('Показывает первые шесть фотографий и первые три соседних предложения на карте и в списке', async () => {
    const images = Array.from({ length: 8 }, (_, index) => `/img/photo-${index}.jpg`);
    const nearbyOffers = Array.from({ length: 5 }, (_, index) => ({ ...NEARBY_OFFER, id: `nearby-${index}`, title: `Соседнее предложение ${index}` }));
    mockOffer(OFFER.id, { ...OFFER_PAGE_DATA, offer: { ...OFFER_DETAILS, images }, nearbyOffers });
    renderPage();
    await screen.findByRole('heading', { name: OFFER.title });
    expect(screen.getAllByRole('img', { name: OFFER.title }).map((image) => image.getAttribute('src'))).toEqual(images.slice(0, 6));
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByText(nearbyOffers[3].title)).not.toBeInTheDocument();
    const map = screen.getByTestId('map');
    expect(map).toHaveAttribute('data-points', [OFFER.id, ...nearbyOffers.slice(0, 3).map((item) => item.id)].join(','));
    expect(map).toHaveAttribute('data-active', OFFER.id);
    await userEvent.hover(screen.getAllByRole('article')[1]);
    expect(map).toHaveAttribute('data-active', OFFER.id);
    await userEvent.unhover(screen.getAllByRole('article')[1]);
    expect(map).toHaveAttribute('data-active', OFFER.id);
  });

  it.each([{ bedrooms: 1, maxAdults: 1, bedroomLabel: '1 Bedroom', adultLabel: 'Max 1 adult' }, { bedrooms: 3, maxAdults: 4, bedroomLabel: '3 Bedrooms', adultLabel: 'Max 4 adults' }])('Согласует названия для $bedrooms спален и $maxAdults гостей', async ({ bedrooms, maxAdults, bedroomLabel, adultLabel }) => {
    mockOffer(OFFER.id, { ...OFFER_PAGE_DATA, offer: { ...OFFER_DETAILS, bedrooms, maxAdults } });
    renderPage();
    await screen.findByRole('heading', { name: OFFER.title });
    expect(screen.getByText(bedroomLabel)).toBeInTheDocument();
    expect(screen.getByText(adultLabel)).toBeInTheDocument();
  });

  it.each([{ rating: 3.1, width: '60%' }, { rating: 4.5, width: '100%' }])('Округляет звёзды для рейтинга $rating и сохраняет точную оценку', async ({ rating, width }) => {
    mockOffer(OFFER.id, { ...OFFER_PAGE_DATA, offer: { ...OFFER_DETAILS, rating } });
    const { container } = renderPage();
    await screen.findByRole('heading', { name: OFFER.title });
    expect(container.querySelector('.offer__stars > span')).toHaveStyle({ width });
    expect(container.querySelector('.offer__rating-value')).toHaveTextContent(String(rating));
  });

  it('Загружает сведения, соседние предложения и отзывы, показывая спиннер до ответа', async () => {
    mockOffer();
    const pending = createPendingResponse();
    environment.adapter.onGet(`/offers/${OFFER.id}`).reply(() => pending.response);
    renderPage();
    expect(screen.getByRole('status')).toBeInTheDocument();
    await act(async () => {
      pending.resolve([200, OFFER_DETAILS]);
      await pending.response;
    });
    expect(await screen.findByRole('heading', { name: OFFER.title })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByText(OFFER_DETAILS.description)).toBeInTheDocument();
    expect(screen.getByText(OFFER_DETAILS.host.name)).toBeInTheDocument();
    OFFER_DETAILS.goods.forEach((good) => expect(screen.getByText(good)).toBeInTheDocument());
    expect(screen.getAllByRole('img', { name: OFFER.title })).toHaveLength(OFFER_DETAILS.images.length);
    expect(screen.getByText(REVIEW.comment)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: NEARBY_OFFER.title })).toBeInTheDocument();
    expect(screen.getByTestId('map')).toHaveAttribute('data-points', `${OFFER.id},${NEARBY_OFFER.id}`);
    expect(environment.adapter.history.get.map((request) => request.url)).toEqual([`/offers/${OFFER.id}`, `/offers/${OFFER.id}/nearby`, `/comments/${OFFER.id}`]);
  });

  it.each([AuthorizationStatus.Auth, AuthorizationStatus.NoAuth])('Показывает форму отзыва в зависимости от авторизации: %s', async (status) => {
    environment.store.dispatch(requireAuthorization(status));
    mockOffer();
    renderPage();
    await screen.findByRole('heading', { name: OFFER.title });
    expect(screen.queryByLabelText('Your review') !== null).toBe(status === AuthorizationStatus.Auth);
  });

  it('Перенаправляет на страницу 404 при отсутствии предложения', async () => {
    mockOffer();
    environment.adapter.onGet(`/offers/${OFFER.id}`).reply(404);
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Страница 404' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('Показывает сообщение об ошибке сервера', async () => {
    mockOffer();
    environment.adapter.onGet(`/offers/${OFFER.id}`).networkError();
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load offer');
    expect(screen.queryByRole('heading', { name: OFFER.title })).not.toBeInTheDocument();
  });

  it('Загружает другое предложение при переходе по карточке соседнего жилья', async () => {
    mockOffer();
    mockOffer(NEARBY_OFFER.id, { offer: { ...OFFER_DETAILS, ...NEARBY_OFFER }, nearbyOffers: [], reviews: [] });
    renderPage();
    await screen.findByRole('heading', { name: OFFER.title });
    await userEvent.click(screen.getByRole('link', { name: NEARBY_OFFER.title }));
    expect(await screen.findByRole('heading', { level: 1, name: NEARBY_OFFER.title })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: OFFER.title })).not.toBeInTheDocument();
    expect(screen.queryByText(REVIEW.comment)).not.toBeInTheDocument();
    expect(screen.getByTestId('map')).toHaveAttribute('data-points', NEARBY_OFFER.id);
    expect(environment.adapter.history.get).toHaveLength(6);
  });

  it('Показывает новый отзыв после отправки формы', async () => {
    environment.store.dispatch(requireAuthorization(AuthorizationStatus.Auth));
    mockOffer();
    const newReview = { ...REVIEW, id: 'new-review', comment: 'A new review about a very comfortable apartment in a beautiful city.' };
    environment.adapter.onPost(`/comments/${OFFER.id}`).reply(200, newReview);
    renderPage();
    await screen.findByLabelText('Your review');
    await userEvent.click(screen.getByTitle('perfect'));
    await userEvent.type(screen.getByLabelText('Your review'), newReview.comment);
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText(newReview.comment)).toBeInTheDocument();
    expect(screen.getByLabelText('Your review')).toHaveValue('');
    expect(screen.getByRole('heading', { name: /Reviews/ })).toHaveTextContent('2');
  });

  it('Отменяет незавершённые запросы при уходе со страницы', async () => {
    mockOffer();
    const pending = createPendingResponse();
    environment.adapter.onGet(`/offers/${OFFER.id}`).reply(() => pending.response);
    const { unmount } = renderPage();
    const signal = environment.adapter.history.get[0].signal;
    expect(signal?.aborted).toBe(false);
    unmount();
    expect(signal?.aborted).toBe(true);
    await act(async () => {
      pending.resolve([200, OFFER_DETAILS]);
      await pending.response;
    });
    expect(environment.store.getState().offer.data).toBeNull();
  });

  it('Открывает главную страницу при нажатии на логотип', async () => {
    mockOffer();
    renderPage();
    await userEvent.click(await screen.findByRole('link', { name: '6 cities logo' }));
    expect(screen.getByRole('heading', { name: 'Главная страница' })).toBeInTheDocument();
  });
});
