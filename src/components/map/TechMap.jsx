import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { metresBetween } from '../../utils/geo';

/**
 * The Leaflet canvas. Given breadcrumbs, draws pins and per-technician trails.
 *
 * Presentational only — data comes from useLocationPoints — so the dispatch
 * board panel and the full Map page render identical geometry at different
 * sizes instead of drifting apart.
 *
 * Tiles are OpenStreetMap rather than the Google Maps JS API, which bills per
 * load and needs a key and a card on file. Moving to Google later is a change
 * to the tileLayer URL and nothing else.
 */

export const STATUS_COLOR = {
  en_route: '#2563EB',
  in_progress: '#D97706',
  completed: '#0B6B4F',
};

/** "Mike Rodriguez" -> "MR". */
export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || '?';

const fmtTime = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * Collapse a technician's breadcrumbs into stops: consecutive updates within
 * ~60 m (arrived then completed at the same house) become one stop, so a
 * later pin can never hide an earlier one at the same spot.
 */
export const toStops = (trail) => {
  const stops = [];
  trail.forEach((p) => {
    const last = stops[stops.length - 1];
    if (last && metresBetween(last, p) < 60) last.events.push(p);
    else stops.push({ lat: p.lat, lng: p.lng, events: [p] });
  });
  // A dot shows what happened at that address, so a finished job is green even
  // if the last update there was the technician leaving for the next one.
  const rank = { completed: 3, in_progress: 2, en_route: 1 };
  stops.forEach((s) => {
    s.latest = s.events[s.events.length - 1];
    s.outcome = s.events.reduce((best, e) => ((rank[e.status] || 0) > (rank[best] || 0) ? e.status : best), s.latest.status);
  });
  return stops;
};

const stopPopup = (techName, stop, isCurrent) =>
  `<div style="min-width:170px">` +
  `<strong>${esc(techName)}</strong>${isCurrent ? ' <span style="color:#6b7280">· latest</span>' : ''}` +
  (stop.latest.customer ? `<br/>${esc(stop.latest.customer)}` : '') +
  stop.events.map((e) =>
    `<div style="display:flex;align-items:center;gap:6px;margin-top:4px">` +
    `<span style="width:8px;height:8px;border-radius:50%;background:${STATUS_COLOR[e.status] || '#5A6478'}"></span>` +
    `${esc(e.label || e.status)} · ${fmtTime(e.at)}</div>`).join('') +
  `</div>`;

/* Current position: a large pin carrying the technician's initials. */
const bigPin = (color, label, dim) =>
  L.divIcon({
    className: '',
    html: `<div style="opacity:${dim ? 0.25 : 1};
      background:${color};width:34px;height:34px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);border:3px solid #fff;
      box-shadow:0 3px 8px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(45deg);color:#fff;font:800 11px/1 ui-sans-serif,system-ui;letter-spacing:.02em">${esc(label)}</span>
    </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -30],
  });

/* Earlier stop: a small dot in the colour of how that stop ended. */
const dot = (color, dim) =>
  L.divIcon({
    className: '',
    html: `<div style="opacity:${dim ? 0.25 : 1};background:${color};width:14px;height:14px;border-radius:50%;
      border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

const TechMap = ({ points, byTech, selectedTech = null, onSelectTech, height = 320, interactive = true, className = '' }) => {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);

  useEffect(() => {
    if (!el.current) return;
    if (!map.current) {
      map.current = L.map(el.current, {
        scrollWheelZoom: interactive,
        dragging: interactive,
        zoomControl: interactive,
        // Centred on the continental US until there is something to fit to.
      }).setView([39.83, -98.58], 4);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
    }
    const g = layer.current;
    g.clearLayers();
    if (!points.length) return;

    const focus = [];
    // Draw the selected technician last so their pins sit on top.
    const entries = [...byTech.entries()].sort(([a], [b]) => (a === selectedTech) - (b === selectedTech));
    entries.forEach(([techName, trail]) => {
      const dim = !!selectedTech && techName !== selectedTech;
      const stops = toStops(trail);
      if (stops.length > 1) {
        L.polyline(stops.map((s) => [s.lat, s.lng]), {
          color: '#21518B', weight: dim ? 1.5 : 2.5, opacity: dim ? 0.15 : 0.6, dashArray: '5,6',
        }).addTo(g);
      }
      stops.forEach((stop, i) => {
        const isCurrent = i === stops.length - 1;
        const color = STATUS_COLOR[isCurrent ? stop.latest.status : stop.outcome] || '#5A6478';
        const m = L.marker([stop.lat, stop.lng], {
          icon: isCurrent ? bigPin(color, initials(techName), dim) : dot(color, dim),
          zIndexOffset: isCurrent ? (dim ? 500 : 1000) : 0,
          title: `${techName}${isCurrent ? ' (latest)' : ''}`,
        }).bindPopup(stopPopup(techName, stop, isCurrent));
        if (onSelectTech) m.on('click', () => onSelectTech(techName));
        m.addTo(g);
        if (!selectedTech || techName === selectedTech) focus.push([stop.lat, stop.lng]);
      });
    });

    if (focus.length) map.current.fitBounds(L.latLngBounds(focus).pad(0.3), { maxZoom: 15 });
  }, [points, byTech, selectedTech, onSelectTech, interactive]);

  // Leaflet measures the container on creation; if it was hidden or has just
  // been resized (collapsing the panel, opening the sidebar) the tiles render
  // into the wrong box until it is told to re-measure.
  useEffect(() => {
    const t = setTimeout(() => map.current?.invalidateSize(), 150);
    const onResize = () => map.current?.invalidateSize();
    window.addEventListener('resize', onResize);
    return () => { clearTimeout(t); window.removeEventListener('resize', onResize); };
  }, [height]);

  useEffect(() => () => { map.current?.remove(); map.current = null; }, []);

  return (
    <div
      ref={el}
      style={{ height }}
      className={`w-full overflow-hidden rounded-lg bg-gray-100 ${className}`}
    />
  );
};

/** Clickable technician list under a map: tap to highlight one route. */
export const TechChips = ({ byTech, selectedTech, onSelectTech }) => (
  <div className="flex flex-wrap items-center gap-2">
    {[...byTech.entries()].map(([tech, trail]) => {
      const last = trail[trail.length - 1];
      const on = selectedTech === tech;
      return (
        <button
          key={tech}
          type="button"
          onClick={() => onSelectTech(on ? null : tech)}
          aria-pressed={on}
          className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition ${
            on ? 'border-brand-navy bg-brand-navy/5 ring-1 ring-brand-navy' : 'border-gray-200 bg-white hover:border-gray-300'
          } ${selectedTech && !on ? 'opacity-50' : ''}`}
        >
          <span
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-extrabold text-white"
            style={{ background: STATUS_COLOR[last.status] || '#5A6478' }}
          >
            {initials(tech)}
          </span>
          <span className="text-left">
            <strong className="font-semibold text-gray-900">{tech}</strong>
            <span className="text-gray-600"> · {last.label || last.status} {fmtTime(last.at)}</span>
          </span>
        </button>
      );
    })}
    {selectedTech && (
      <button type="button" onClick={() => onSelectTech(null)} className="text-xs font-semibold text-brand-navy hover:underline">
        Show everyone
      </button>
    )}
  </div>
);

export const MapLegend = () => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
    {[['En route', STATUS_COLOR.en_route], ['Arrived', STATUS_COLOR.in_progress], ['Completed', STATUS_COLOR.completed]].map(([label, c]) => (
      <span key={label} className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
        {label}
      </span>
    ))}
    <span className="flex items-center gap-1.5" title="Big pin with initials: where that technician is now. Small dot: an earlier stop today.">
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-gray-500 text-[7px] font-extrabold text-white">MR</span>
      now
      <span className="ml-1 h-2 w-2 rounded-full bg-gray-400" />
      earlier
    </span>
  </div>
);

export default TechMap;
