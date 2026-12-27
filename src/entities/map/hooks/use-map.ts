import { useEffect, useState, MutableRefObject, useRef } from 'react';
import { Map, TileLayer } from 'leaflet';
import { City } from '../../../types';
import { TileLayerConfig } from '../consts';

function useMap(
  mapRef: MutableRefObject<HTMLElement | null>,
  city: City,
): Map | null {
  const [map, setMap] = useState<Map | null>(null);
  const initialCityRef = useRef(city);

  useEffect(() => {
    if (mapRef.current !== null) {
      const initialCity = initialCityRef.current;
      const instance = new Map(mapRef.current, {
        center: {
          lat: initialCity.latitude,
          lng: initialCity.longitude,
        },
        zoom: initialCity.zoom,
      });

      const layer = new TileLayer(
        TileLayerConfig.UrlTemplate,
        {
          attribution: TileLayerConfig.Attribution,
        },
      );

      instance.addLayer(layer);

      setMap(instance);
      return () => {
        instance.remove();
      };
    }
  }, [mapRef]);

  return map;
}

export default useMap;
