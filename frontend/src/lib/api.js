export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
const REQUEST_TIMEOUT_MS = 30000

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
      throw new Error(`API request failed: ${response.status}`)
    }

    return response.json()
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('API request timed out')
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
