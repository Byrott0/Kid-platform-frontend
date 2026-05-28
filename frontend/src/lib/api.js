const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function request(path, options) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json()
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

export function test_sendChatMessage(message) {
  return request('/chat/test_message', {
    method: 'POST',
    body: JSON.stringify({ message }),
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
