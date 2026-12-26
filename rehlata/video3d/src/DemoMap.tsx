import * as turf from '@turf/turf';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {useEffect, useRef, useState} from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from 'remotion';

// Coordinates are [longitude, latitude].
const stops: {name: string; at: [number, number]}[] = [
  {name: 'Jakarta', at: [106.8272, -6.1754]},
  {name: 'Semarang', at: [110.4203, -6.9932]},
  {name: 'Surabaya', at: [112.7521, -7.2575]},
];
const route = turf.lineString(stops.map((s) => s.at));
const routeLength = turf.length(route);

const partialRoute = (progress: number) =>
  // Turf fails on zero-length slices, so keep a tiny segment at progress 0.
  turf.lineSliceAlong(route, 0, Math.max(0.001, routeLength * progress));

export const DemoMap: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const {delayRender, continueRender} = useDelayRender();
  const [map, setMap] = useState<maplibregl.Map | null>(null);
  const [loading] = useState(() => delayRender('Loading map'));

  useEffect(() => {
    if (!ref.current) return;
    maplibregl.setWorkerUrl(
      new URL(staticFile('maplibre/maplibre-gl-worker.mjs'), window.location.href).href,
    );
    const instance = new maplibregl.Map({
      container: ref.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      bounds: turf.bbox(route) as [number, number, number, number],
      fitBoundsOptions: {padding: 170},
      interactive: false,
      attributionControl: false,
      fadeDuration: 0,
      canvasContextAttributes: {preserveDrawingBuffer: true},
    });
    instance.on('load', () => {
      instance.addSource('route', {type: 'geojson', data: partialRoute(0)});
      instance.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: {'line-cap': 'round', 'line-join': 'round'},
        paint: {'line-color': '#e2472f', 'line-width': 12},
      });
      instance.addSource('stops', {
        type: 'geojson',
        data: turf.featureCollection(stops.map((s) => turf.point(s.at, {name: s.name}))),
      });
      instance.addLayer({
        id: 'stops',
        type: 'circle',
        source: 'stops',
        paint: {
          'circle-color': '#e2472f',
          'circle-radius': 15,
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 5,
        },
      });
      instance.addLayer({
        id: 'stop-labels',
        type: 'symbol',
        source: 'stops',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Bold'],
          'text-size': 42,
          'text-anchor': 'bottom',
          'text-offset': [0, -0.7],
          'text-allow-overlap': true,
        },
        paint: {'text-color': '#1c1c1c', 'text-halo-color': '#ffffff', 'text-halo-width': 4},
      });
      instance.once('idle', () => {
        setMap(instance);
        continueRender(loading);
      });
    });
  }, [continueRender, loading]);

  useEffect(() => {
    if (!map) return;
    const handle = delayRender('Rendering map frame');
    const progress = interpolate(frame, [10, durationInFrames - 15], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    map.getSource<maplibregl.GeoJSONSource>('route')?.setData(partialRoute(progress));
    map.once('idle', () => continueRender(handle));
    map.triggerRepaint();
  }, [continueRender, delayRender, durationInFrames, frame, map]);

  return (
    <AbsoluteFill style={{backgroundColor: '#dfeaf0'}}>
      <div ref={ref} style={{position: 'absolute', width, height}} />
      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 50,
          fontFamily: 'Montserrat',
          fontWeight: 600,
          fontSize: 20,
          color: '#444',
        }}
      >
        OpenFreeMap © OpenMapTiles · Data © OpenStreetMap
      </div>
    </AbsoluteFill>
  );
};
