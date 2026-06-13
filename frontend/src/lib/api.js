export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
const REQUEST_TIMEOUT_MS = 120000

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, options) {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
      signal: controller.signal,
    })

    if (!response.ok) {
      let detail = ''

      try {
        const errorData = await response.json()
        detail = typeof errorData?.detail === 'string' ? errorData.detail : ''
      } catch {
        // The status code is enough when the backend did not return JSON.
      }

      throw new ApiError(detail || `API request failed: ${response.status}`, response.status)
    }

    const contentType = response.headers.get('content-type') ?? ''

    if (!contentType.includes('application/json')) {
      throw new ApiError('De backend gaf geen geldig JSON-antwoord.', response.status)
    }

    return await response.json()
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError('Subbi deed te lang over het antwoord. Probeer het nog een keer.')
    }

    throw error
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export function getDistricts() {
  return request('/api/districts')
}

export function getDistrict(districtId) {
  return request(`/api/districts/${districtId}`)
}

export function getDistrictHeatmap({ year, category } = {}) {
  const params = new URLSearchParams()
  if (year) params.set('year', year)
  if (category) params.set('category', category)
  const query = params.toString()
  return request(`/api/districts/heatmap${query ? `?${query}` : ''}`)
}

export function getCityTrend() {
  return request('/api/city/trend')
}

export function sendChatMessage(message, history = []) {
  return request('/chat/message_chatbot', {
    method: 'POST',
    body: JSON.stringify({ message, history }),
  })
}

export function getChatStartMessage() {
  return request('/chat/start_subsidy')
}

export function chooseChatOption(optionId) {
  return request('/chat/option', {
    method: 'POST',
    body: JSON.stringify({ option_id: optionId }),
  })
}
