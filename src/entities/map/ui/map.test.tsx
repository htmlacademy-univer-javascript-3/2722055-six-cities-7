import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import { Map as LeafletMap, Marker } from 'leaflet';
import { CITIES } from '../../../consts';
import { MarkerConfig } from '../consts';
import Map from './map';

describe('Компонент карты', () => {
  const points = [
    { id: 'one', title: 'Первое предложение', latitude: 48.85, longitude: 2.35 },
    { id: 'two', title: 'Второе предложение', latitude: 48.86, longitude: 2.36 },
  ];
  afterEach(() => vi.restoreAllMocks());

  it('Создаёт и удаляет карту без ошибок при повторном запуске эффектов в StrictMode', () => {
    const { container, unmount } = render(<StrictMode><Map city={CITIES[0]} points={points} activeOfferId="one" /></StrictMode>);
    expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(2);
    expect(container.querySelector('.leaflet-marker-icon')).toHaveAttribute('src', MarkerConfig.ActiveIconUrl);
    expect(() => unmount()).not.toThrow();
  });

  it('Создаёт маркеры и меняет только иконки при выборе предложения', () => {
    const { container, rerender } = render(<Map city={CITIES[0]} points={points} />);
    const markers = Array.from(container.querySelectorAll('.leaflet-marker-icon'));
    expect(markers).toHaveLength(2);
    const addTo = vi.spyOn(Marker.prototype, 'addTo');
    rerender(<Map city={CITIES[0]} points={points} activeOfferId="one" />);
    expect(markers[0]).toHaveAttribute('src', MarkerConfig.ActiveIconUrl);
    expect(markers[1]).toHaveAttribute('src', MarkerConfig.DefaultIconUrl);
    rerender(<Map city={CITIES[0]} points={points} activeOfferId="two" />);
    expect(markers[0]).toHaveAttribute('src', MarkerConfig.DefaultIconUrl);
    expect(markers[1]).toHaveAttribute('src', MarkerConfig.ActiveIconUrl);
    rerender(<Map city={CITIES[0]} points={points} />);
    markers.forEach((marker) => expect(marker).toHaveAttribute('src', MarkerConfig.DefaultIconUrl));
    expect(addTo).not.toHaveBeenCalled();
  });

  it('Обновляет маркеры и центр при изменении города и предложений', () => {
    const { container, rerender } = render(<Map city={CITIES[0]} points={points} />);
    const setView = vi.spyOn(LeafletMap.prototype, 'setView');
    rerender(<Map city={CITIES[3]} points={[{ ...points[0], latitude: 52.36, longitude: 4.9 }]} />);
    expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(1);
    expect(setView).toHaveBeenCalledWith({ lat: CITIES[3].latitude, lng: CITIES[3].longitude }, CITIES[3].zoom);
  });

  it('Удаляет карту при размонтировании', () => {
    const { unmount } = render(<Map city={CITIES[0]} points={points} />);
    const remove = vi.spyOn(LeafletMap.prototype, 'remove');
    unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
