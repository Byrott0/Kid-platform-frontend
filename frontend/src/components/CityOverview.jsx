import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import leaflet from 'leaflet'
import 'leaflet/dist/leaflet.css'

import '../CityMap.css'
import { SiteFooter, SiteHeader } from './SiteChrome.jsx'

function Stat({ label, value }) {
  return (
    <div className="stat">
      <p className="statLabel">{label}</p>
      <p className="statValue">{value}</p>
    </div>
  )
}

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

const BASE_STYLE = {
  color: 'rgba(11, 110, 61, 0.55)',
  weight: 2,
  fillColor: 'rgba(11, 110, 61, 0.14)',
  fillOpacity: 1,
}

const HOVER_STYLE = {
  color: 'rgba(11, 110, 61, 1)',
  weight: 3,
  fillColor: 'rgba(11, 110, 61, 0.22)',
  fillOpacity: 1,
}

const ACTIVE_STYLE = {
  color: 'rgba(11, 110, 61, 1)',
  weight: 3,
  fillColor: 'rgba(11, 110, 61, 0.28)',
  fillOpacity: 1,
}

// Helpers om fake polygons te maken (alleen om hover/klik gedrag te testen)
function polygonFeature({ id, name, ring }) {
  // GeoJSON gebruikt [lng, lat]
  return {
    type: 'Feature',
    properties: { id, name },
    geometry: {
      type: 'Polygon',
      coordinates: [ring],
    },
  }
}

function softPolygonFromBox({ id, name, west, south, east, north }) {
  const dx = (east - west) * 0.18
  const dy = (north - south) * 0.18

  const ring = [
    [west + dx, south],
    [east - dx, south],
    [east, south + dy],
    [east, north - dy],
    [east - dx, north],
    [west + dx, north],
    [west, north - dy],
    [west, south + dy],
    [west + dx, south],
  ]

  return polygonFeature({ id, name, ring })
}

export default function CityOverview() {
  const { districtId } = useParams()
  const districts = useMemo(
    () => [
      { id: 'centrum', name: 'Centrum' },
      { id: 'escamp', name: 'Escamp' },
      { id: 'laak', name: 'Laak' },
      { id: 'scheveningen', name: 'Scheveningen' },
      { id: 'segbroek', name: 'Segbroek' },
      { id: 'haagse-hout', name: 'Haagse Hout' },
      { id: 'loosduinen', name: 'Loosduinen' },
      { id: 'leidschenveen-ypenburg', name: 'Leidschenveen-Ypenburg' },
    ],
    [],
  )
  const initialDistrictId = districts.some((district) => district.id === districtId) ? districtId : null

  // Leaflet refs
  const mapDivRef = useRef(null)
  const mapRef = useRef(null)
  const districtLayersByIdRef = useRef(new Map())

  // UI state
  const [hoveredDistrictId, setHoveredDistrictId] = useState(null)
  const [activeDistrictId, setActiveDistrictId] = useState(initialDistrictId)
  const activeDistrictIdRef = useRef(initialDistrictId)

  const hoveredDistrict = districts.find((d) => d.id === hoveredDistrictId) ?? null
  const activeDistrict = districts.find((d) => d.id === activeDistrictId) ?? null

  function setActiveDistrict(id) {
    activeDistrictIdRef.current = id
    setActiveDistrictId(id)
  }

  // Placeholder GeoJSON (NIET echte stadsdeelgrenzen)
  const districtsGeoJson = useMemo(() => {
    // Rond Den Haag centrum (ongeveer). Vervang later door echte GeoJSON.
    return {
      type: 'FeatureCollection',
      features: [
        softPolygonFromBox({ id: 'centrum', name: 'Centrum', west: 4.285, south: 52.067, east: 4.325, north: 52.092 }),
        softPolygonFromBox({ id: 'laak', name: 'Laak', west: 4.315, south: 52.060, east: 4.355, north: 52.082 }),
        softPolygonFromBox({ id: 'scheveningen', name: 'Scheveningen', west: 4.255, south: 52.085, east: 4.325, north: 52.125 }),
        softPolygonFromBox({ id: 'segbroek', name: 'Segbroek', west: 4.240, south: 52.070, east: 4.285, north: 52.100 }),
        softPolygonFromBox({ id: 'haagse-hout', name: 'Haagse Hout', west: 4.335, south: 52.082, east: 4.395, north: 52.115 }),
        softPolygonFromBox({ id: 'loosduinen', name: 'Loosduinen', west: 4.220, south: 52.030, east: 4.285, north: 52.070 }),
        softPolygonFromBox({ id: 'escamp', name: 'Escamp', west: 4.285, south: 52.020, east: 4.360, north: 52.067 }),
        softPolygonFromBox({
          id: 'leidschenveen-ypenburg',
          name: 'Leidschenveen-Ypenburg',
          west: 4.340,
          south: 52.030,
          east: 4.450,
          north: 52.085,
        }),
      ],
    }
  }, [])

  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return

    // 1) init map
    const map = leaflet.map(mapDivRef.current, { zoomControl: true }).setView([52.0705, 4.3007], 12)
    mapRef.current = map

    const districtLayersById = districtLayersByIdRef.current

    leaflet
      .tileLayer(TILE_URL, {
        attribution: TILE_ATTRIBUTION,
        maxZoom: 19,
      })
      .addTo(map)
    

    // 3) districts overlay (hover/click)
    const geoJsonLayer = leaflet.geoJSON(districtsGeoJson, {
      style: BASE_STYLE,
      onEachFeature(feature, layer) {
        const id = feature?.properties?.id

        if (id) districtLayersById.set(id, layer)

        layer.on('mouseover', () => {
          layer.setStyle(HOVER_STYLE)
          if (id) setHoveredDistrictId(id)
        })

        layer.on('mouseout', () => {
          // active district behoudt active style, anders base style
          const activeId = activeDistrictIdRef.current
          if (id && id === activeId) layer.setStyle(ACTIVE_STYLE)
          else layer.setStyle(BASE_STYLE)

          setHoveredDistrictId(null)
        })

        layer.on('click', () => {
          if (!id) return
          setActiveDistrict(id)
          map.fitBounds(layer.getBounds(), { padding: [20, 20] })

          // reset styles voor alle layers, en zet active style
          districtLayersById.forEach((l, key) => {
            l.setStyle(key === id ? ACTIVE_STYLE : BASE_STYLE)
          })
        })
      },
    }).addTo(map)

    // Zoom zodat je alle polygons ziet
    try {
      map.fitBounds(geoJsonLayer.getBounds(), { padding: [20, 20] })
    } catch {
      // ignore
    }

    if (initialDistrictId) {
      const initialLayer = districtLayersById.get(initialDistrictId)
      if (initialLayer) {
        initialLayer.setStyle(ACTIVE_STYLE)
        map.fitBounds(initialLayer.getBounds(), { padding: [20, 20] })
      }
    }

    return () => {
      districtLayersById.clear()
      map.remove()
      mapRef.current = null
    }
  }, [districtsGeoJson, initialDistrictId])

  function zoomToDistrict(id) {
    const map = mapRef.current
    const layer = districtLayersByIdRef.current.get(id)
    if (!map || !layer) return

    setActiveDistrict(id)
    map.fitBounds(layer.getBounds(), { padding: [20, 20] })

    districtLayersByIdRef.current.forEach((l, key) => {
      l.setStyle(key === id ? ACTIVE_STYLE : BASE_STYLE)
    })
  }

  return (
    <>
      <SiteHeader />
      <main className="appMain">
        <section className="section" aria-label="Kaart">
          <div className="sectionInner">
            <div className="sectionHeader">
              <h2>Stadsdelen & subsidieoverzicht</h2>
              <p>Hover/klik op de kaart of kies een stadsdeel uit de lijst.</p>
            </div>

            <div className="mapLayout">
              <div className="mapPanel" aria-label="Kaartcontainer">
                <div className="mapCanvas" ref={mapDivRef} aria-label="OpenStreetMap kaart" />
              </div>

              <aside className="mapSidebar" aria-label="Stadsdelen en details">
                <section className="card" aria-label="Stadsdelen">
                  <h2 className="cardTitle">Stadsdelen</h2>
                  <p className="cardText">Klik om op de kaart in te zoomen of open de stadsdeelpagina.</p>

                  <ul className="districtList">
                    {districts.map((district) => (
                      <li key={district.id} className="districtListItem">
                        <Link
                          className="districtButton"
                          to={`/stadsdelen/${district.id}`}
                          onMouseEnter={() => setHoveredDistrictId(district.id)}
                          onFocus={() => setHoveredDistrictId(district.id)}
                          onMouseLeave={() => setHoveredDistrictId(null)}
                          onBlur={() => setHoveredDistrictId(null)}
                          onClick={() => zoomToDistrict(district.id)}
                          aria-current={activeDistrictId === district.id ? 'page' : undefined}
                        >
                          <span>{district.name}</span>
                          <span className="districtButtonMeta">Open</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="card" aria-label="Hover details">
                  <h2 className="cardTitle">Details</h2>
                  <p className="cardText">
                    {hoveredDistrict ? (
                      <span>
                        Hover: <strong>{hoveredDistrict.name}</strong>
                      </span>
                    ) : activeDistrict ? (
                      <span>
                        Geselecteerd: <strong>{activeDistrict.name}</strong>
                      </span>
                    ) : (
                      <span>Hover of klik op een stadsdeel.</span>
                    )}
                  </p>

                  <div className="statGrid" role="list">
                    <div role="listitem">
                      <Stat label="Aantal aanvragen" value="—" />
                    </div>
                    <div role="listitem">
                      <Stat label="Toegekend" value="—" />
                    </div>
                    <div role="listitem">
                      <Stat label="In behandeling" value="—" />
                    </div>
                    <div role="listitem">
                      <Stat label="Totaal bedrag" value="—" />
                    </div>
                  </div>

                  <div className="inputGrid" aria-label="Velden om later te koppelen">
                    <div className="inputField">
                      <label className="inputLabel" htmlFor="district-notes">
                        Notities (placeholder)
                      </label>
                      <textarea
                        className="inputControl"
                        id="district-notes"
                        rows={3}
                        placeholder="Koppel dit later aan je data (bijv. per stadsdeel)."
                        readOnly
                      />
                    </div>
                  </div>
                </section>

                <section className="card" aria-label="Subsidies">
                  <h2 className="cardTitle">Subsidies (placeholder)</h2>
                  <p className="cardText">Vul later met echte data per stadsdeel.</p>

                  <div className="placeholderRows" aria-hidden="true">
                    <div className="placeholderRow" />
                    <div className="placeholderRow" />
                    <div className="placeholderRow" />
                  </div>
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
