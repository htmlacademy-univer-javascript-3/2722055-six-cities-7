import { memo, useRef, useEffect } from 'react';
import { Icon, Marker, layerGroup } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import useMap from '../hooks';
import type { City, Point } from '../../../types';
import { URL_MARKER_CURRENT, URL_MARKER_DEFAULT } from '../consts';

const DEFAULT_ICON = new Icon({
  iconUrl: URL_MARKER_DEFAULT,
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});

const ACTIVE_ICON = new Icon({
  iconUrl: URL_MARKER_CURRENT,
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});

type MapPoint = Point & { id?: string };

type MapProps = {
  city: City;
  points: MapPoint[];
  activeOfferId?: string | null;
};

function Map(props: MapProps): JSX.Element {
  const { city, points, activeOfferId = null } = props;

  const mapRef = useRef(null);
  const map = useMap(mapRef, city);
  const markersRef = useRef<{ id?: string; marker: Marker }[]>([]);
  const { latitude, longitude, zoom } = city;

  useEffect(() => {
    if (map) {
      map.setView({ lat: latitude, lng: longitude }, zoom);
    }
  }, [map, latitude, longitude, zoom]);

  useEffect(() => {
    if (map) {
      const markerLayer = layerGroup().addTo(map);
      points.forEach((point) => {
        const marker = new Marker(
          {
            lat: point.latitude,
            lng: point.longitude,
          },
          { icon: DEFAULT_ICON },
        );

        marker.addTo(markerLayer);
        markersRef.current.push({ id: point.id, marker });
      });

      return () => {
        map.removeLayer(markerLayer);
        markersRef.current = [];
      };
    }
  }, [map, points]);

  useEffect(() => {
    markersRef.current.forEach(({ id, marker }) => {
      const icon = id === activeOfferId ? ACTIVE_ICON : DEFAULT_ICON;
      if (marker.options.icon !== icon) {
        marker.setIcon(icon);
      }
    });
  }, [map, points, activeOfferId]);

  return <div style={{ height: '100%', width: '100%' }} ref={mapRef}></div>;
}

const MemoizedMap = memo(Map);

export default MemoizedMap;
