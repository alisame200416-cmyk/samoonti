import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Bakery, Governorate, RealMapBakery } from '../types';
import type { SupportedLang } from '../utils/bakeryLogic';
import { getSimulatedRouteWaypoints, interpolateRoutePoint } from '../utils/bakeryLogic';
import { pickLocalized, type TranslationDict } from '../i18n/translations';
import { localizePlace } from '../i18n/localizeData';
import {
  IRAQI_MAP_PLATFORMS,
  copyCoordsToClipboard,
  getNavCopiedMessage,
} from '../lib/iraqMaps';

interface IraqMapProps {
  centerLat: number;
  centerLng: number;
  zoom?: number;
  bakeries: Bakery[];
  realBakeries?: RealMapBakery[];
  governorates?: Governorate[];
  lang: SupportedLang;
  t: TranslationDict;
  onSelectBakery?: (bakeryId: number) => void;
  onSelectGovernorate?: (governorateId: string) => void;
  onNotify?: (msg: string) => void;
  tracking?: {
    bakeryLat: number;
    bakeryLng: number;
    customerLat: number;
    customerLng: number;
    active: boolean;
    bakeryLabel: string;
  } | null;
  heightClass?: string;
}

const TILE_CONFIG: Record<SupportedLang, { url: string; attribution: string; maxZoom: number }> = {
  en: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 18,
  },
  ar: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap',
    maxZoom: 18,
  },
  ku: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 16,
  },
};

function makeBakeryIcon() {
  return L.divIcon({
    className: 'samoonti-marker',
    html: `<div style="width:36px;height:36px;border-radius:10px;background:#2E4735;color:#FAF8F3;border:2px solid #FAF8F3;box-shadow:0 4px 12px rgba(28,27,24,0.28);display:flex;align-items:center;justify-content:center;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3C7.5 3 4 7 4 12s3.5 9 8 9 8-4 8-9-3.5-9-8-9Z"/><path d="M12 7v10"/></svg></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

function makeCustomerIcon() {
  return L.divIcon({
    className: 'samoonti-marker',
    html: `<div style="width:28px;height:28px;border-radius:999px;background:#1C1B18;color:#FAF8F3;border:3px solid #FAF8F3;box-shadow:0 3px 10px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function makeRealBakeryIcon() {
  return L.divIcon({
    className: 'samoonti-real-marker',
    html: `<div style="width:20px;height:20px;border-radius:999px;background:#B88B44;color:#FAF8F3;border:2px solid #FAF8F3;box-shadow:0 2px 6px rgba(28,27,24,0.28);display:flex;align-items:center;justify-content:center;"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="6"/></svg></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function makeCourierIcon() {
  return L.divIcon({
    className: 'samoonti-marker',
    html: `<div style="width:34px;height:34px;border-radius:999px;background:#B88B44;color:#FAF8F3;border:2.5px solid #FAF8F3;box-shadow:0 4px 14px rgba(122,75,42,0.45);display:flex;align-items:center;justify-content:center;"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

function makeGovernorateLabelIcon(label: string, isRtl: boolean, offsetY = 0, offsetX = 0) {
  const safe = label.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const dir = isRtl ? 'rtl' : 'ltr';
  return L.divIcon({
    className: 'samoonti-gov-label',
    html: `<div dir="${dir}" style="white-space:nowrap;padding:2px 8px;border-radius:999px;background:rgba(250,248,243,0.95);color:#1C1B18;border:1px solid rgba(46,71,53,0.28);box-shadow:0 1px 4px rgba(28,27,24,0.14);font-size:11px;font-weight:700;line-height:1.4;text-align:center;transform:translate(calc(-50% + ${offsetX}px),calc(-50% + ${offsetY}px));cursor:pointer;">${safe}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function IraqMap({
  centerLat,
  centerLng,
  zoom = 12,
  bakeries,
  realBakeries = [],
  governorates = [],
  lang,
  t,
  onSelectBakery,
  onSelectGovernorate,
  onNotify,
  tracking = null,
  heightClass = 'h-[460px]',
}: IraqMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const labelGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [centerLat, centerLng],
      zoom,
      scrollWheelZoom: false,
      attributionControl: false,
    });
    L.control.attribution({ prefix: false }).addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    labelGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      layerGroupRef.current = null;
      labelGroupRef.current = null;
    };
  }, []);

  // Swap tile layer & zoom button labels whenever language changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const cfg = TILE_CONFIG[lang];
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }
    const layer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    });
    layer.addTo(map);
    layer.bringToBack();
    tileLayerRef.current = layer;

    const container = map.getContainer();
    container.setAttribute('data-map-lang', lang);
    const zoomInBtn = container.querySelector('.leaflet-control-zoom-in');
    const zoomOutBtn = container.querySelector('.leaflet-control-zoom-out');
    if (zoomInBtn) {
      zoomInBtn.setAttribute('title', t.map.zoomIn);
      zoomInBtn.setAttribute('aria-label', t.map.zoomIn);
    }
    if (zoomOutBtn) {
      zoomOutBtn.setAttribute('title', t.map.zoomOut);
      zoomOutBtn.setAttribute('aria-label', t.map.zoomOut);
    }
  }, [lang, t.map.zoomIn, t.map.zoomOut]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (zoom <= 6 && !tracking) {
      const iraqBounds = L.latLngBounds(
        [29.7, 39.2],
        [37.2, 48.6],
      );
      map.fitBounds(iraqBounds, { padding: [24, 24], maxZoom: 6, animate: true });
    } else {
      map.setView([centerLat, centerLng], zoom, { animate: true });
    }
  }, [centerLat, centerLng, zoom, tracking]);

  // Render localized governorate label overlays (Kurdish always overlays cleanly on label-free base; EN/AR already have city labels on tiles)
  useEffect(() => {
    const map = mapRef.current;
    const labelGroup = labelGroupRef.current;
    if (!map || !labelGroup) return;

    const drawLabels = () => {
      labelGroup.clearLayers();
      if (tracking || governorates.length === 0) return;
      if (lang !== 'ku') return;

      const currentZoom = map.getZoom();
      // At nationwide zoom, show spaced regional governorates so labels never collide; show all 18 when zoomed in.
      const wideViewIds = new Set([
        'duhok',
        'erbil',
        'sulaymaniyah',
        'nineveh',
        'kirkuk',
        'anbar',
        'baghdad',
        'diyala',
        'karbala',
        'najaf',
        'wasit',
        'maysan',
        'muthanna',
        'basra',
      ]);

      const customOffset: Record<string, [number, number]> = {
        baghdad: [0, 32],
        basra: [-4, 32],
        erbil: [0, -32],
        najaf: [-10, 14],
        karbala: [-32, 12],
        diyala: [12, -14],
        sulaymaniyah: [22, 6],
        kirkuk: [-24, 8],
        duhok: [-6, -12],
        muthanna: [-8, 12],
      };

      governorates.forEach((gov) => {
        if (currentZoom <= 6 && !wideViewIds.has(gov.id)) return;
        const label = pickLocalized(gov, lang);
        const nearBakery = bakeries.some(
          (b) => Math.abs(b.lat - gov.lat) < 0.3 && Math.abs(b.lng - gov.lng) < 0.3,
        );
        const [offsetX, offsetY] = customOffset[gov.id] ?? [0, nearBakery ? 32 : 0];
        const marker = L.marker([gov.lat, gov.lng], {
          icon: makeGovernorateLabelIcon(label, true, offsetY, offsetX),
          zIndexOffset: 400,
        });
        if (onSelectGovernorate) {
          marker.on('click', () => onSelectGovernorate(gov.id));
        }
        marker.addTo(labelGroup);
      });
    };

    drawLabels();
    map.on('zoomend', drawLabels);
    return () => {
      map.off('zoomend', drawLabels);
    };
  }, [bakeries, governorates, lang, onSelectGovernorate, tracking]);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (tracking) {
      const waypoints = getSimulatedRouteWaypoints(
        tracking.bakeryLat,
        tracking.bakeryLng,
        tracking.customerLat,
        tracking.customerLng,
        28,
      );
      L.polyline(waypoints, {
        color: '#2E4735',
        weight: 4,
        dashArray: '8 6',
        opacity: 0.85,
      }).addTo(group);

      L.marker([tracking.bakeryLat, tracking.bakeryLng], {
        icon: makeBakeryIcon(),
      })
        .bindPopup(tracking.bakeryLabel)
        .addTo(group);

      L.marker([tracking.customerLat, tracking.customerLng], {
        icon: makeCustomerIcon(),
      })
        .bindPopup(t.map.legendCustomer)
        .addTo(group);

      const startPt = interpolateRoutePoint(
        tracking.bakeryLat,
        tracking.bakeryLng,
        tracking.customerLat,
        tracking.customerLng,
        tracking.active ? 0.25 : 0.05,
      );
      const courierMarker = L.marker([startPt.lat, startPt.lng], {
        icon: makeCourierIcon(),
      })
        .bindPopup(t.map.legendCourier)
        .addTo(group);

      map.fitBounds(L.latLngBounds(waypoints).pad(0.28));

      if (tracking.active) {
        let progress = 0.22;
        const timer = window.setInterval(() => {
          progress += 0.012;
          if (progress > 0.94) progress = 0.08;
          const pt = interpolateRoutePoint(
            tracking.bakeryLat,
            tracking.bakeryLng,
            tracking.customerLat,
            tracking.customerLng,
            progress,
          );
          courierMarker.setLatLng([pt.lat, pt.lng]);
        }, 420);
        return () => window.clearInterval(timer);
      }
      return;
    }

    // Standard marketplace bakery markers
    bakeries.forEach((b) => {
      const marker = L.marker([b.lat, b.lng], {
        icon: makeBakeryIcon(),
        zIndexOffset: 300,
      }).addTo(group);

      const name = pickLocalized(b, lang);
      const popupEl = document.createElement('div');
      popupEl.style.minWidth = '180px';
      popupEl.style.fontFamily = 'inherit';
      popupEl.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');

      const title = document.createElement('div');
      title.style.fontWeight = '700';
      title.style.fontSize = '13px';
      title.style.color = '#1C1B18';
      title.textContent = name;
      popupEl.appendChild(title);

      const meta = document.createElement('div');
      meta.style.fontSize = '11px';
      meta.style.color = '#5C574D';
      meta.style.margin = '4px 0 8px';
      meta.textContent = `${localizePlace(b.neighborhood, lang)} · ${b.prepTimeMin} ${t.bakery.minutes} · ★ ${b.rating.toFixed(1)}`;
      popupEl.appendChild(meta);

      const appendNavLinks = (parent: HTMLElement, lat: number, lng: number) => {
        const navWrap = document.createElement('div');
        navWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;margin-top:6px;';
        (['qimap', 'lvnmap'] as const).forEach((platform) => {
          const link = document.createElement('a');
          link.href = IRAQI_MAP_PLATFORMS[platform].url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = IRAQI_MAP_PLATFORMS[platform].popupLabel[lang];
          link.style.cssText =
            platform === 'qimap'
              ? 'display:block;text-align:center;width:100%;padding:5px 8px;background:#F2EDE2;color:#2E4735;border:1px solid rgba(46,71,53,0.28);border-radius:6px;font-size:11px;font-weight:700;text-decoration:none;'
              : 'display:block;text-align:center;width:100%;padding:5px 8px;background:#FFFFFF;color:#7A4B2A;border:1px solid rgba(122,75,42,0.28);border-radius:6px;font-size:11px;font-weight:600;text-decoration:none;';
          link.onclick = () => {
            void copyCoordsToClipboard(lat, lng);
            onNotify?.(getNavCopiedMessage(platform, lang, lat, lng));
          };
          navWrap.appendChild(link);
        });
        parent.appendChild(navWrap);
      };

      if (onSelectBakery) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = t.map.viewBakery;
        btn.style.cssText =
          'width:100%;padding:6px 10px;background:#2E4735;color:#FAF8F3;border:none;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;';
        btn.onclick = () => onSelectBakery(b.id);
        popupEl.appendChild(btn);
      }
      appendNavLinks(popupEl, b.lat, b.lng);
      marker.bindPopup(popupEl);
    });

    // Real Iraqi bakeries fetched live from OpenStreetMap Nominatim
    const osmBadge =
      lang === 'en'
        ? 'Real bakery · OpenStreetMap'
        : lang === 'ku'
          ? 'نانەواخانەی ڕاستەقینە · OpenStreetMap'
          : 'مخبز حقيقي · OpenStreetMap';

    realBakeries.forEach((rb) => {
      const marker = L.marker([rb.lat, rb.lng], {
        icon: makeRealBakeryIcon(),
        zIndexOffset: 220,
      }).addTo(group);

      const popupEl = document.createElement('div');
      popupEl.style.minWidth = '185px';
      popupEl.style.fontFamily = 'inherit';
      popupEl.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');

      const badge = document.createElement('div');
      badge.style.cssText = 'font-size:10px;font-weight:700;color:#7A4B2A;margin-bottom:2px;';
      badge.textContent = osmBadge;
      popupEl.appendChild(badge);

      const title = document.createElement('div');
      title.style.cssText = 'font-weight:700;font-size:13px;color:#1C1B18;';
      title.textContent = rb.name;
      popupEl.appendChild(title);

      if (rb.address) {
        const meta = document.createElement('div');
        meta.style.cssText = 'font-size:11px;color:#5C574D;margin:3px 0 6px;';
        meta.textContent = rb.address;
        popupEl.appendChild(meta);
      }

      const navWrap = document.createElement('div');
      navWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;margin-top:6px;';
      (['qimap', 'lvnmap'] as const).forEach((platform) => {
        const link = document.createElement('a');
        link.href = IRAQI_MAP_PLATFORMS[platform].url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = IRAQI_MAP_PLATFORMS[platform].popupLabel[lang];
        link.style.cssText =
          platform === 'qimap'
            ? 'display:block;text-align:center;width:100%;padding:5px 8px;background:#2E4735;color:#FAF8F3;border:none;border-radius:6px;font-size:11px;font-weight:700;text-decoration:none;'
            : 'display:block;text-align:center;width:100%;padding:5px 8px;background:#F2EDE2;color:#7A4B2A;border:1px solid rgba(122,75,42,0.28);border-radius:6px;font-size:11px;font-weight:600;text-decoration:none;';
        link.onclick = () => {
          void copyCoordsToClipboard(rb.lat, rb.lng);
          onNotify?.(getNavCopiedMessage(platform, lang, rb.lat, rb.lng));
        };
        navWrap.appendChild(link);
      });
      popupEl.appendChild(navWrap);
      marker.bindPopup(popupEl);
    });

    // Subtle customer location marker
    L.marker([centerLat, centerLng], { icon: makeCustomerIcon(), zIndexOffset: 250 })
      .bindPopup(t.map.legendCustomer)
      .addTo(group);
  }, [bakeries, centerLat, centerLng, lang, onNotify, onSelectBakery, realBakeries, t, tracking]);

  const tileSourceNote =
    lang === 'en' ? t.map.tileSourceEn : lang === 'ku' ? t.map.tileSourceKu : t.map.tileSourceAr;

  const realLegendLabel =
    lang === 'en'
      ? `Real bakeries (${realBakeries.length})`
      : lang === 'ku'
        ? `نانەواخانەی ڕاستەقینە (${realBakeries.length})`
        : `مخابز حقيقية (${realBakeries.length})`;

  return (
    <div className="space-y-2.5">
      <div
        ref={containerRef}
        data-testid="iraq-leaflet-map"
        className={`w-full ${heightClass} rounded-xl overflow-hidden border border-[#1C1B18]/12`}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C574D]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#2E4735] inline-block" />
            {t.map.legendBakery}
          </span>
          {!tracking && realBakeries.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#B88B44] inline-block" />
              {realLegendLabel}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#1C1B18] inline-block" />
            {t.map.legendCustomer}
          </span>
          {tracking && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#B88B44] inline-block" />
              {t.map.legendCourier}
            </span>
          )}
        </div>
        <span className="text-[11px]">{tracking ? t.orders.simulatedNotice : tileSourceNote}</span>
      </div>
    </div>
  );
}
