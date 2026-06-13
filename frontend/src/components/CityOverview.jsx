import { useEffect, useRef, useState } from 'react'
import leaflet from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useParams } from 'react-router-dom'

import '../CityMap.css'
import { getCityTrend, getDistrict, getDistrictHeatmap, getDistricts } from '../lib/api.js'
import { SiteFooter, SiteHeader } from './SiteChrome.jsx'
import {
  TrendLineChart,
  CategoryBarChart,
  Per100BarChart,
  StatusStackedChart,
} from './SubsidyCharts.jsx'

// ── Kaartconfiguratie ────────────────────────────────────────────────────────

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

const STADSDELEN_API =
  'https://den-haag-opendata.opendatasoft.com/api/explore/v2.1/catalog/datasets/stadsdelen/exports/json'

// Den Haag kleurenpalet voor de polygonen
const BASE_STYLE = { color: '#005C2A', weight: 2, fillColor: '#005C2A', fillOpacity: 0.12 }
const NO_DATA_COLOR = '#9ca3af'
const HEAT_COLORS = ['#d9f0df', '#a9d8b6', '#70bb89', '#368f5c', '#0e5a31']

// Zet stadsdeelnaam om naar interne ID (bv. "Haagse Hout" → "haagse-hout")
function nameToId(name) {
  return name.toLowerCase().replace(/\s+/g, '-')
}

const CHART_TABS = [
  { id: 'trend',    label: 'Aanvragen per jaar' },
  { id: 'category', label: 'Per categorie' },
  { id: 'per100',   label: 'Per 100 inwoners' },
  { id: 'status',   label: 'Status per jaar' },
]

// ── Sub-componenten ──────────────────────────────────────────────────────────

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
function fmtRate(n) { return n == null ? 'Geen data' : `${n.toLocaleString('nl-NL')}%` }

function heatColor(rate) {
  if (rate == null) return NO_DATA_COLOR
  const index = Math.min(HEAT_COLORS.length - 1, Math.floor(rate / 20))
  return HEAT_COLORS[index]
}

function createMapTooltip(name, stats) {
  if (!stats) return name

  const wrapper = document.createElement('div')
  wrapper.className = 'heatmapTooltip'

  const title = document.createElement('strong')
  title.textContent = name
  wrapper.appendChild(title)

  const values = [
    ['Totaal aanvragen', fmt(stats.total_applications)],
    ['Toegekend', fmt(stats.granted)],
    ['Afgewezen', fmt(stats.rejected)],
    ['In behandeling', fmt(stats.pending)],
    ['Toekenningspercentage', fmtRate(stats.grant_rate)],
  ]

  values.forEach(([label, value]) => {
    const row = document.createElement('span')
    row.textContent = `${label}: ${value}`
    wrapper.appendChild(row)
  })

  return wrapper
}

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
        <div role="listitem" className="statFull">
          <Stat label="Totaal toegekend bedrag" value={fmtEur(data.total_granted_amount)} />
        </div>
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

// ── Hoofdcomponent ───────────────────────────────────────────────────────────

export default function CityOverview() {
  const { districtId } = useParams()

  // Backend subsidiedata
  const [allDistricts, setAllDistricts]           = useState([])
  const [activeDistrictId, setActiveDistrictId]   = useState(districtId ?? null)
  const [hoveredDistrictId, setHoveredDistrictId] = useState(null)
  const [detailData, setDetailData]               = useState(null)
  const [detailLoading, setDetailLoading]         = useState(false)
  const [listError, setListError]                 = useState(null)
  const [cityTrend, setCityTrend]                 = useState([])
  const [activeChart, setActiveChart]             = useState('trend')
  const [compareOnMap, setCompareOnMap]           = useState(false)
  const [heatmapYear, setHeatmapYear]             = useState('')
  const [heatmapCategory, setHeatmapCategory]     = useState('')
  const [heatmapData, setHeatmapData]             = useState([])
  const [heatmapYears, setHeatmapYears]           = useState([])
  const [heatmapCategories, setHeatmapCategories] = useState([])
  const [heatmapLoading, setHeatmapLoading]       = useState(false)
  const [heatmapError, setHeatmapError]           = useState(null)

  // Open data stadsdelen geodata
  const [geoData, setGeoData]     = useState([])   // array van API-items
  const [geoError, setGeoError]   = useState(null)
  const [mapReady, setMapReady]   = useState(false) // wordt true nadat Leaflet is geïnitialiseerd

  const activeDistrictIdRef = useRef(null)
  const compareOnMapRef     = useRef(false)
  const heatmapByIdRef      = useRef(new Map())
  const mapDivRef           = useRef(null)
  const mapRef              = useRef(null)
  const layersRef           = useRef(new Map())

  // Sync URL-param naar state
  useEffect(() => {
    if (districtId) {
      activeDistrictIdRef.current = districtId
      setActiveDistrictId(districtId)
    }
  }, [districtId])

  // Haal subsidiedata + stadsdeeltrend op van eigen backend
  useEffect(() => {
    getDistricts()
      .then(setAllDistricts)
      .catch(() => setListError('Kan stadsdelen niet laden — serverstatus error'))

    getCityTrend()
      .then(setCityTrend)
      .catch(() => {})
  }, [])

  // Haal echte polygoondata op van Den Haag Open Data
  useEffect(() => {
    fetch(STADSDELEN_API)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then(setGeoData)
      .catch(() => setGeoError('Kan kaartgrenzen niet laden van Den Haag Open Data.'))
  }, [])

  // Haal detail op wanneer actief stadsdeel wijzigt
  useEffect(() => {
    if (!activeDistrictId) { setDetailData(null); return }
    setDetailLoading(true)
    getDistrict(activeDistrictId)
      .then(d => { setDetailData(d); setDetailLoading(false) })
      .catch(() => setDetailLoading(false))
  }, [activeDistrictId])

  useEffect(() => {
    compareOnMapRef.current = compareOnMap
  }, [compareOnMap])

  useEffect(() => {
    heatmapByIdRef.current = new Map(heatmapData.map(item => [item.id, item]))
  }, [heatmapData])

  useEffect(() => {
    if (!compareOnMap) return

    let ignore = false

    getDistrictHeatmap({
      year: heatmapYear,
      category: heatmapCategory,
    })
      .then(result => {
        if (ignore) return
        setHeatmapData(result.districts ?? [])
        setHeatmapYears(result.years ?? [])
        setHeatmapCategories(result.categories ?? [])
        setHeatmapLoading(false)
      })
      .catch(() => {
        if (ignore) return
        setHeatmapData([])
        setHeatmapError('Kan de kaartvergelijking niet laden.')
        setHeatmapLoading(false)
      })

    return () => { ignore = true }
  }, [compareOnMap, heatmapYear, heatmapCategory])

  function districtStyle(id, hovered = false) {
    const active = activeDistrictIdRef.current === id

    if (compareOnMapRef.current) {
      const stats = heatmapByIdRef.current.get(id)
      return {
        color: active ? '#FFB400' : hovered ? '#003D1C' : '#ffffff',
        weight: active ? 5 : hovered ? 3 : 1.5,
        fillColor: heatColor(stats?.grant_rate),
        fillOpacity: 0.82,
      }
    }

    return {
      ...BASE_STYLE,
      color: active ? '#003D1C' : '#005C2A',
      weight: active || hovered ? 3 : 2,
      fillOpacity: active ? 0.4 : hovered ? 0.28 : 0.12,
    }
  }

  // ── Effect A: initialiseer de basiskaart (één keer) ─────────────────────
  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return

    const map = leaflet
      .map(mapDivRef.current, { zoomControl: true })
      .setView([52.0705, 4.3007], 12)

    mapRef.current = map
    leaflet.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map)
    setMapReady(true)

    return () => {
      layersRef.current.clear()
      map.remove()
      mapRef.current = null
      setMapReady(false)
    }
  }, [])

  // ── Effect B: voeg GeoJSON-polygonen toe zodra kaart + data klaar zijn ───
  useEffect(() => {
    const map = mapRef.current
    if (!map || !geoData.length) return

    const layers = layersRef.current

    // Verwijder bestaande polygoonlagen
    layers.forEach(l => l.remove())
    layers.clear()

    const bounds = leaflet.latLngBounds([])

    geoData.forEach(item => {
      const id   = nameToId(item.stadsdeelnaam)
      const name = item.stadsdeelnaam

      // geo_shape is al een GeoJSON Feature
      const layer = leaflet
        .geoJSON(item.geo_shape, { style: () => districtStyle(id) })
        .bindTooltip(name, { direction: 'top', sticky: true })
        .addTo(map)

      layers.set(id, layer)

      try { bounds.extend(layer.getBounds()) } catch { /* lege geometrie */ }

      layer.on('mouseover', () => {
        layer.setStyle(districtStyle(id, true))
        setHoveredDistrictId(id)
      })
      layer.on('mouseout', () => {
        layer.setStyle(districtStyle(id))
        setHoveredDistrictId(null)
      })
      layer.on('click', () => {
        activeDistrictIdRef.current = id
        setActiveDistrictId(id)
        try { map.fitBounds(layer.getBounds(), { padding: [40, 40] }) } catch { /* ignore */ }
        layers.forEach((l, key) => l.setStyle(districtStyle(key)))
      })
    })

    // Pas de kaart aan zodat alle stadsdelen zichtbaar zijn
    try {
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [20, 20] })
    } catch { /* ignore */ }

    // Als er al een actief stadsdeel is, pas stijl toe
    if (activeDistrictIdRef.current) {
      const active = layers.get(activeDistrictIdRef.current)
      if (active) active.setStyle(districtStyle(activeDistrictIdRef.current))
    }
  }, [mapReady, geoData])

  useEffect(() => {
    layersRef.current.forEach((layer, id) => {
      layer.setStyle(districtStyle(id))
      const stats = compareOnMapRef.current ? heatmapByIdRef.current.get(id) : null
      const district = allDistricts.find(item => item.id === id)
      layer.setTooltipContent(createMapTooltip(district?.name ?? id, stats))
    })
  }, [compareOnMap, heatmapData, activeDistrictId, allDistricts])

  function toggleMapComparison() {
    const next = !compareOnMap
    if (next) {
      setActiveChart('status')
      setHeatmapData([])
      setHeatmapLoading(true)
      setHeatmapError(null)
    }
    setCompareOnMap(next)
  }

  function changeHeatmapYear(event) {
    setHeatmapData([])
    setHeatmapLoading(true)
    setHeatmapError(null)
    setHeatmapYear(event.target.value)
  }

  function changeHeatmapCategory(event) {
    setHeatmapData([])
    setHeatmapLoading(true)
    setHeatmapError(null)
    setHeatmapCategory(event.target.value)
  }

  // Zoom naar stadsdeel en activeer het
  function zoomToDistrict(id) {
    const map   = mapRef.current
    const layer = layersRef.current.get(id)
    if (!map || !layer) return
    activeDistrictIdRef.current = id
    setActiveDistrictId(id)
    try { map.fitBounds(layer.getBounds(), { padding: [20, 20] }) } catch { /* ignore */ }
    layersRef.current.forEach((l, key) => l.setStyle(districtStyle(key)))
  }

  // Sidebar-lijst: gebruik backend-data als beschikbaar, anders namen uit geo-API
  const sidebarDistricts = allDistricts.length
    ? allDistricts
    : geoData.map(item => ({ id: nameToId(item.stadsdeelnaam), name: item.stadsdeelnaam }))

  const hoveredDistrict = sidebarDistricts.find(d => d.id === hoveredDistrictId) ?? null
  const activeDistrict  = sidebarDistricts.find(d => d.id === activeDistrictId)  ?? null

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
        mapComparison={compareOnMap}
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
            {geoError  && <p className="apiError">{geoError}</p>}

            <div className="mapLayout">
              {/* Kaart */}
              <div className="mapPanel" aria-label="Kaartcontainer">
                <div className="mapCanvas" ref={mapDivRef} aria-label="OpenStreetMap kaart van Den Haag" />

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
                    <button
                      type="button"
                      className={`visualizationTab heatmapTab${compareOnMap ? ' heatmapTabActive' : ''}`}
                      aria-pressed={compareOnMap}
                      onClick={toggleMapComparison}
                    >
                      Vergelijk op kaart
                    </button>
                  </div>

                  {activeChart === 'status' && compareOnMap && (
                    <div className="heatmapControls">
                      <label className="heatmapFilter">
                        <span>Jaar</span>
                        <select
                          value={heatmapYear}
                          onChange={changeHeatmapYear}
                        >
                          <option value="">Alle jaren</option>
                          {heatmapYears.map(year => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </select>
                      </label>
                      <label className="heatmapFilter">
                        <span>Categorie</span>
                        <select
                          value={heatmapCategory}
                          onChange={changeHeatmapCategory}
                        >
                          <option value="">Alle categorieën</option>
                          {heatmapCategories.map(category => (
                            <option key={category} value={category}>
                              {category.charAt(0).toUpperCase() + category.slice(1)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}

                  {activeChart === 'status' && compareOnMap && (
                    <div className="heatmapStatus" aria-live="polite">
                      {heatmapLoading && <p>Kaartvergelijking laden…</p>}
                      {heatmapError && <p className="heatmapError">{heatmapError}</p>}
                      {!heatmapLoading && !heatmapError && !heatmapData.some(d => d.total_applications > 0) && (
                        <p>Geen aanvragen gevonden voor deze filters.</p>
                      )}
                      {!heatmapLoading && !heatmapError && heatmapData.some(d => d.total_applications > 0) && (
                        <div className="heatmapLegend" aria-label="Legenda toekenningspercentage">
                          <span>Geen data</span>
                          <i className="legendNoData" />
                          <span>Laag</span>
                          <span className="legendGradient" />
                          <span>Hoog</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="selectedChart" role="tabpanel">
                    {selectedChart}
                  </div>
                </section>
              </div>

              {/* Zijbalk */}
              <aside className="mapSidebar" aria-label="Stadsdelen en details">

                <section className="card" aria-label="Stadsdelen">
                  <h2 className="cardTitle">Stadsdelen</h2>
                  <p className="cardText">Klik om in te zoomen en statistieken te zien.</p>
                  <ul className="districtList">
                    {sidebarDistricts.map(d => (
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
                          {d.total_applications != null && (
                            <span className="districtButtonBadge">{d.total_applications} aanvr.</span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>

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
