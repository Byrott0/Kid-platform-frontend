import {
  ResponsiveContainer,
  LineChart, Line,
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  Cell,
} from 'recharts'

// ---------------------------------------------------------------------------
// Design tokens — consistent met de rest van de app
// ---------------------------------------------------------------------------
const C_GREEN   = '#0b6e3d'
const C_BLUE    = '#3b82f6'
const C_AMBER   = '#f59e0b'
const C_RED     = '#ef4444'
const C_MUTED   = '#6b7280'
const C_BORDER  = '#e5e7eb'
const C_SURFACE = '#f6f8fb'

const CATEGORY_COLORS = {
  jeugd:     '#0b6e3d',
  sport:     '#3b82f6',
  cultuur:   '#8b5cf6',
  zorg:      '#f59e0b',
  onderwijs: '#06b6d4',
  wonen:     '#ef4444',
  welzijn:   '#ec4899',
}

const CHART_MARGIN = { top: 8, right: 16, left: 0, bottom: 0 }

// ---------------------------------------------------------------------------
// Shared tooltip + axis formatters
// ---------------------------------------------------------------------------
function fmtEur(v) {
  if (v == null) return '—'
  if (v >= 1_000_000) return `€ ${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000)     return `€ ${(v / 1_000).toFixed(0)}k`
  return `€ ${v}`
}

function TooltipBox({ active, payload, label, valueFormatter = (v) => v }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#fff', border: `1px solid ${C_BORDER}`,
      borderRadius: 10, padding: '10px 14px', fontSize: 13,
      boxShadow: '0 4px 16px rgba(11,18,32,0.08)',
    }}>
      <p style={{ margin: '0 0 6px', fontWeight: 700, color: '#111827' }}>{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ margin: '2px 0', color: p.color }}>
          {p.name}: <strong>{valueFormatter(p.value)}</strong>
        </p>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Chart wrapper card
// ---------------------------------------------------------------------------
function ChartCard({ title, subtitle, children, placeholder }) {
  return (
    <div className="chartCard">
      <div className="chartCardHeader">
        <p className="chartCardTitle">{title}</p>
        {subtitle && <p className="chartCardSub">{subtitle}</p>}
      </div>
      {placeholder
        ? <div className="chartPlaceholder"><p>{placeholder}</p></div>
        : <div className="chartBody">{children}</div>
      }
    </div>
  )
}

// ---------------------------------------------------------------------------
// Chart 1 — Lijndiagram: aanvragen per jaar (stadsdeel vs. stadsgemiddelde)
// ---------------------------------------------------------------------------
export function TrendLineChart({ districtData, cityTrend, districtName }) {
  if (!cityTrend?.length) return (
    <ChartCard title="Aanvragen per jaar" placeholder="Laden…" />
  )

  // Merge district-by-year with city totals per year
  const cityMap = Object.fromEntries(cityTrend.map(r => [r.year, r]))
  const numDistricts = 8

  const data = cityTrend.map(city => {
    const district = districtData?.find(d => d.year === city.year)
    return {
      year: city.year,
      stadsbrede: Math.round(city.total_applications / numDistricts),
      ...(district ? { stadsdeel: district.total_applications } : {}),
    }
  })

  return (
    <ChartCard
      title="Aanvragen per jaar"
      subtitle={districtName ? `${districtName} vs. stadsgemiddelde` : 'Stadsgemiddelde per jaar'}
    >
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={CHART_MARGIN}>
          <CartesianGrid strokeDasharray="3 3" stroke={C_BORDER} />
          <XAxis dataKey="year" tick={{ fontSize: 12, fill: C_MUTED }} />
          <YAxis tick={{ fontSize: 12, fill: C_MUTED }} width={40} />
          <Tooltip content={<TooltipBox />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line
            type="monotone" dataKey="stadsbrede" name="Stadsgemiddelde"
            stroke={C_BLUE} strokeWidth={2} dot={{ r: 3 }} strokeDasharray="4 3"
          />
          {districtData && (
            <Line
              type="monotone" dataKey="stadsdeel" name={districtName ?? 'Stadsdeel'}
              stroke={C_GREEN} strokeWidth={2.5} dot={{ r: 4 }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// ---------------------------------------------------------------------------
// Chart 2 — Horizontale staafgrafiek: aanvragen per categorie
// ---------------------------------------------------------------------------
export function CategoryBarChart({ byCategory, districtName }) {
  if (!districtName) return (
    <ChartCard
      title="Aanvragen per categorie"
      subtitle="Selecteer een stadsdeel op de kaart"
      placeholder="Klik op een stadsdeel om de categorie-verdeling te zien."
    />
  )

  const data = [...(byCategory ?? [])].sort((a, b) => b.total_applications - a.total_applications)

  return (
    <ChartCard
      title="Aanvragen per categorie"
      subtitle={districtName}
    >
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ ...CHART_MARGIN, left: 70 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C_BORDER} horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12, fill: C_MUTED }} />
          <YAxis
            type="category" dataKey="category" width={65}
            tick={{ fontSize: 12, fill: C_MUTED, textTransform: 'capitalize' }}
            tickFormatter={v => v.charAt(0).toUpperCase() + v.slice(1)}
          />
          <Tooltip
            content={<TooltipBox valueFormatter={v => `${v} aanvr.`} />}
          />
          <Bar dataKey="total_applications" name="Aanvragen" radius={[0, 6, 6, 0]}>
            {data.map(entry => (
              <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] ?? C_GREEN} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// ---------------------------------------------------------------------------
// Chart 3 — Staafgrafiek: aanvragen per 100 inwoners per stadsdeel
// ---------------------------------------------------------------------------
export function Per100BarChart({ allDistricts, activeDistrictId }) {
  const data = [...(allDistricts ?? [])]
    .sort((a, b) => b.applications_per_100 - a.applications_per_100)
    .map(d => ({ name: d.name.replace('Leidschenveen-Ypenburg', 'Leidschenv.'), id: d.id, value: d.applications_per_100 }))

  return (
    <ChartCard
      title="Aanvragen per 100 inwoners"
      subtitle="Vergelijking alle stadsdelen (totaal 2019–2024)"
    >
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={CHART_MARGIN}>
          <CartesianGrid strokeDasharray="3 3" stroke={C_BORDER} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: C_MUTED }} interval={0} angle={-20} textAnchor="end" height={48} />
          <YAxis tick={{ fontSize: 12, fill: C_MUTED }} width={36} />
          <Tooltip content={<TooltipBox valueFormatter={v => `${v} per 100`} />} />
          <Bar dataKey="value" name="Per 100 inwoners" radius={[6, 6, 0, 0]}>
            {data.map(d => (
              <Cell
                key={d.id}
                fill={d.id === activeDistrictId ? C_GREEN : 'rgba(11,110,61,0.35)'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// ---------------------------------------------------------------------------
// Chart 4 — Gestapeld staafdiagram: status per jaar
// ---------------------------------------------------------------------------
export function StatusStackedChart({ byYear, districtName, mapComparison }) {
  if (!districtName) return (
    <ChartCard
      title="Statusverdeling per jaar"
      subtitle="Selecteer een stadsdeel op de kaart"
      placeholder={mapComparison
        ? "De kaartvergelijking is actief. Klik op een stadsdeel voor de statusverdeling."
        : "Klik op een stadsdeel om de statusverdeling per jaar te zien."}
    />
  )

  return (
    <ChartCard
      title="Statusverdeling per jaar"
      subtitle={districtName}
    >
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={byYear ?? []} margin={CHART_MARGIN}>
          <CartesianGrid strokeDasharray="3 3" stroke={C_BORDER} />
          <XAxis dataKey="year" tick={{ fontSize: 12, fill: C_MUTED }} />
          <YAxis tick={{ fontSize: 12, fill: C_MUTED }} width={40} />
          <Tooltip content={<TooltipBox />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="granted"  name="Toegekend"      stackId="s" fill={C_GREEN} />
          <Bar dataKey="pending"  name="In behandeling" stackId="s" fill={C_AMBER} />
          <Bar dataKey="rejected" name="Afgewezen"      stackId="s" fill={C_RED} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
