import { memo, useRef, useEffect } from 'react';
import { Icon, Marker, layerGroup } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import useMap from '../hooks';
import type { City, Point } from '../../../types';
import { MarkerConfig } from '../consts';
import './map.css';

type MapPoint = Point & { id?: string };

type MapProps = {
  city: City;
  points: MapPoint[];
  activeOfferId?: string | null;
};

type OfferMarker = {
  id?: string;
  marker: Marker;
};

const DEFAULT_ICON = new Icon({
  iconUrl: MarkerConfig.DefaultIconUrl,
  iconSize: MarkerConfig.IconSize,
  iconAnchor: MarkerConfig.IconAnchor,
});

const ACTIVE_ICON = new Icon({
  iconUrl: MarkerConfig.ActiveIconUrl,
  iconSize: MarkerConfig.IconSize,
  iconAnchor: MarkerConfig.IconAnchor,
});

function Map(props: MapProps): JSX.Element {
  const { city, points, activeOfferId = null } = props;

  const mapRef = useRef(null);
  const map = useMap(mapRef, city);
  const markersRef = useRef<OfferMarker[]>([]);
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

  return <div className="map__canvas" ref={mapRef}></div>;
}

const MemoizedMap = memo(Map);

export default MemoizedMap;
