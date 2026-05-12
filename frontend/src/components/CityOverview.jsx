import { useEffect, useMemo, useRef, useState } from 'react'
import leaflet from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useParams } from 'react-router-dom'

import '../CityMap.css'
import { getCityTrend, getDistrict, getDistricts } from '../lib/api.js'
import { SiteFooter, SiteHeader } from './SiteChrome.jsx'
import {
  TrendLineChart,
  CategoryBarChart,
  Per100BarChart,
  StatusStackedChart,
} from './SubsidyCharts.jsx'

// openstreetmap & stadsdelen config

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

const BASE_STYLE   = { color: 'rgba(11,110,61,0.55)', weight: 2, fillColor: 'rgba(11,110,61,0.22)', fillOpacity: 1 }
const HOVER_STYLE  = { color: 'rgba(11,110,61,1)',    weight: 3, fillColor: 'rgba(11,110,61,0.32)', fillOpacity: 1 }
const ACTIVE_STYLE = { color: 'rgba(11,110,61,1)',    weight: 3, fillColor: 'rgba(11,110,61,0.42)', fillOpacity: 1 }

const DISTRICT_CIRCLES = [
  { id: 'centrum',                name: 'Centrum',                center: [52.0785, 4.3120], radius: 1450 },
  { id: 'laak',                   name: 'Laak',                   center: [52.0648, 4.3360], radius: 1150 },
  { id: 'scheveningen',           name: 'Scheveningen',           center: [52.1040, 4.2860], radius: 1850 },
  { id: 'segbroek',               name: 'Segbroek',               center: [52.0835, 4.2740], radius: 1400 },
  { id: 'haagse-hout',            name: 'Haagse Hout',            center: [52.0935, 4.3525], radius: 1450 },
  { id: 'loosduinen',             name: 'Loosduinen',             center: [52.0550, 4.2540], radius: 1750 },
  { id: 'escamp',                 name: 'Escamp',                 center: [52.0450, 4.3050], radius: 1950 },
  { id: 'leidschenveen-ypenburg', name: 'Leidschenveen-Ypenburg', center: [52.0540, 4.3970], radius: 2100 },
]

const CHART_TABS = [
  { id: 'trend', label: 'Aanvragen per jaar' },
  { id: 'category', label: 'Per categorie' },
  { id: 'per100', label: 'Per 100 inwoners' },
  { id: 'status', label: 'Status per jaar' },
]

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function Stat({ label, value, highlight }) {
  return (
    <div className={`stat${highlight ? ' statHighlight' : ''}`}>
      <p className="statLabel">{label}</p>
      <p className="statValue">{value}</p>
    </div>
  )
}

function fmt(n)    { return n == null ? '—' : n.toLocaleString('nl-NL') }
function fmtEur(n) { return n == null ? '—' : `€ ${Math.round(n).toLocaleString('nl-NL')}` }
function fmtPct(n) { return n == null ? '—' : `${n}%` }

function GrantRate({ granted, total }) {
  if (!total) return null
  const pct = Math.round((granted / total) * 100)
  return (
    <div className="grantBar" role="img" aria-label={`Toekenningspercentage: ${pct}%`}>
      <div className="grantBarFill" style={{ width: `${pct}%` }} />
      <span className="grantBarLabel">{pct}% toegekend</span>
    </div>
  )
}

function DistrictDetail({ data, loading }) {
  if (loading) return <p className="cardText">Laden…</p>
  if (!data)   return <p className="cardText">Hover of klik op een stadsdeel.</p>

  return (
    <>
      <h3 className="detailName">{data.name}</h3>

      <GrantRate granted={data.granted} total={data.total_applications} />

      <div className="statGrid" role="list">
        <div role="listitem"><Stat label="Totaal aanvragen"    value={fmt(data.total_applications)} highlight /></div>
        <div role="listitem"><Stat label="Inwoners"            value={fmt(data.population)} /></div>
        <div role="listitem"><Stat label="Per 100 inwoners"    value={data.applications_per_100 ?? '—'} highlight /></div>
        <div role="listitem"><Stat label="Toegekend"           value={fmt(data.granted)} /></div>
        <div role="listitem"><Stat label="Afgewezen"           value={fmt(data.rejected)} /></div>
        <div role="listitem"><Stat label="In behandeling"      value={fmt(data.pending)} /></div>
        <div role="listitem" className="statFull"><Stat label="Totaal toegekend bedrag" value={fmtEur(data.total_granted_amount)} /></div>
      </div>

      {data.by_year?.length > 0 && (
        <div className="yearBreakdown">
          <p className="breakdownTitle">Aanvragen per jaar</p>
          {data.by_year.map(y => (
            <div key={y.year} className="yearRow">
              <span className="yearLabel">{y.year}</span>
              <span className="yearCount">{fmt(y.total_applications)}</span>
              <span className="yearGranted">{fmt(y.granted)} ✓</span>
            </div>
          ))}
        </div>
      )}

      {data.by_category?.length > 0 && (
        <div className="yearBreakdown">
          <p className="breakdownTitle">Top categorieën</p>
          {data.by_category.slice(0, 5).map(c => (
            <div key={c.category} className="yearRow">
              <span className="yearLabel" style={{ textTransform: 'capitalize' }}>{c.category}</span>
              <span className="yearCount">{fmt(c.total_applications)}</span>
              <span className="yearGranted">{fmtEur(c.total_granted_amount)}</span>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

export default function CityOverview() {
  const { districtId } = useParams()
  const [allDistricts, setAllDistricts]         = useState([])
  const [activeDistrictId, setActiveDistrictId] = useState(districtId ?? null)
  const [hoveredDistrictId, setHoveredDistrictId] = useState(null)
  const [detailData, setDetailData]             = useState(null)
  const [detailLoading, setDetailLoading]       = useState(false)
  const [listError, setListError]               = useState(null)
  const [cityTrend, setCityTrend]               = useState([])
  const [activeChart, setActiveChart]           = useState('trend')

  const activeDistrictIdRef = useRef(null)
  const mapDivRef           = useRef(null)
  const mapRef              = useRef(null)
  const layersRef           = useRef(new Map())

  useEffect(() => {
    if (districtId) {
      activeDistrictIdRef.current = districtId
      setActiveDistrictId(districtId)
    }
  }, [districtId])

  // Fetch overview list + city trend once
  useEffect(() => {
    getDistricts()
      .then(setAllDistricts)
      .catch(() => setListError('Kan stadsdelen niet laden — serverstatus error'))

    getCityTrend()
      .then(setCityTrend)
      .catch(() => {})
  }, [])

  // Fetch detail when active district changes
  useEffect(() => {
    if (!activeDistrictId) { setDetailData(null); return }
    setDetailLoading(true)
    getDistrict(activeDistrictId)
      .then(d => { setDetailData(d); setDetailLoading(false) })
      .catch(() => setDetailLoading(false))
  }, [activeDistrictId])

  const districtCircles = useMemo(() => DISTRICT_CIRCLES, [])

  // Init Leaflet map
  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return

    const map = leaflet.map(mapDivRef.current, { zoomControl: true }).setView([52.0705, 4.3007], 12)
    mapRef.current = map

    leaflet.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map)

    const layers = layersRef.current

    const bounds = leaflet.latLngBounds([])

    districtCircles.forEach(({ id, name, center, radius }) => {
      const layer = leaflet.circle(center, { ...BASE_STYLE, radius })
        .bindTooltip(name, { direction: 'top', sticky: true })
        .addTo(map)

      layers.set(id, layer)
      bounds.extend(layer.getBounds())

      layer.on('mouseover', () => {
        layer.setStyle(HOVER_STYLE)
        setHoveredDistrictId(id)
      })
      layer.on('mouseout', () => {
        const aid = activeDistrictIdRef.current
        layer.setStyle(id === aid ? ACTIVE_STYLE : BASE_STYLE)
        setHoveredDistrictId(null)
      })
      layer.on('click', () => {
        activeDistrictIdRef.current = id
        setActiveDistrictId(id)
        map.fitBounds(layer.getBounds(), { padding: [40, 40] })
        layers.forEach((l, key) => l.setStyle(key === id ? ACTIVE_STYLE : BASE_STYLE))
      })
    })

    try { map.fitBounds(bounds, { padding: [20, 20] }) } catch { /* ignore */ }

    return () => { layers.clear(); map.remove(); mapRef.current = null }
  }, [districtCircles])

  function zoomToDistrict(id) {
    const map   = mapRef.current
    const layer = layersRef.current.get(id)
    if (!map || !layer) return
    activeDistrictIdRef.current = id
    setActiveDistrictId(id)
    map.fitBounds(layer.getBounds(), { padding: [20, 20] })
    layersRef.current.forEach((l, key) => l.setStyle(key === id ? ACTIVE_STYLE : BASE_STYLE))
  }

  const hoveredDistrict = allDistricts.find(d => d.id === hoveredDistrictId) ?? null
  const activeDistrict  = allDistricts.find(d => d.id === activeDistrictId)  ?? null

  const selectedChart = {
    trend: (
      <TrendLineChart
        districtData={detailData?.by_year}
        cityTrend={cityTrend}
        districtName={activeDistrict?.name}
      />
    ),
    category: (
      <CategoryBarChart
        byCategory={detailData?.by_category}
        districtName={activeDistrict?.name}
      />
    ),
    per100: (
      <Per100BarChart
        allDistricts={allDistricts}
        activeDistrictId={activeDistrictId}
      />
    ),
    status: (
      <StatusStackedChart
        byYear={detailData?.by_year}
        districtName={activeDistrict?.name}
      />
    ),
  }[activeChart]

  return (
    <>
      <SiteHeader />
      <main className="appMain">
        <section className="section" aria-label="Kaart">
          <div className="sectionInner">
            <div className="sectionHeader">
              <h2>Stadsdelen &amp; subsidieoverzicht</h2>
              <p>Klik op de kaart of de lijst om statistieken per stadsdeel te bekijken.</p>
            </div>

            {listError && <p className="apiError">{listError}</p>}

            <div className="mapLayout">
              {/* Map */}
              <div className="mapPanel" aria-label="Kaartcontainer">
                <div className="mapCanvas" ref={mapDivRef} aria-label="OpenStreetMap kaart" />

                <section className="mapVisualizations" aria-label="Visualisaties">
                  <div className="visualizationHeader">
                    <div>
                      <h2>Visualisaties</h2>
                      <p>
                        {activeDistrict
                          ? `Subsidiedata voor ${activeDistrict.name}.`
                          : 'Klik op een stadsdeel om stadsdeel-specifieke grafieken te activeren.'}
                      </p>
                    </div>
                  </div>

                  <div className="visualizationTabs" role="tablist" aria-label="Kies visualisatie">
                    {CHART_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeChart === tab.id}
                        className={`visualizationTab${activeChart === tab.id ? ' visualizationTabActive' : ''}`}
                        onClick={() => setActiveChart(tab.id)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="selectedChart" role="tabpanel">
                    {selectedChart}
                  </div>
                </section>
              </div>

              {/* Sidebar */}
              <aside className="mapSidebar" aria-label="Stadsdelen en details">

                {/* District list */}
                <section className="card" aria-label="Stadsdelen">
                  <h2 className="cardTitle">Stadsdelen</h2>
                  <p className="cardText">Klik om in te zoomen en statistieken te zien.</p>
                  <ul className="districtList">
                    {allDistricts.map(d => (
                      <li key={d.id} className="districtListItem">
                        <button
                          type="button"
                          className={`districtButton${d.id === activeDistrictId ? ' districtButtonActive' : ''}`}
                          onMouseEnter={() => setHoveredDistrictId(d.id)}
                          onFocus={() => setHoveredDistrictId(d.id)}
                          onMouseLeave={() => setHoveredDistrictId(null)}
                          onBlur={() => setHoveredDistrictId(null)}
                          onClick={() => zoomToDistrict(d.id)}
                        >
                          <span className="districtButtonName">{d.name}</span>
                          <span className="districtButtonBadge">{d.total_applications} aanvr.</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Detail panel */}
                <section className="card" aria-label="Statistieken stadsdeel">
                  <h2 className="cardTitle">
                    {hoveredDistrict ? `Hover: ${hoveredDistrict.name}` : 'Details'}
                  </h2>
                  <DistrictDetail
                    data={activeDistrictId ? detailData : null}
                    loading={detailLoading}
                  />
                </section>

              </aside>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
