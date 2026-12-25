const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export async function apiRequest(endpoint, options = {}) {
const token = localStorage.getItem('darb_token')

const headers = {
'Content-Type': 'application/json',
...options.headers
}

if (token) {
headers.Authorization = `Bearer ${token}`
}

const response = await fetch(`${API_BASE_URL}${endpoint}`, {
...options,
headers
})

const data = await response.json().catch(() => null)

if (response.status === 401) {
localStorage.removeItem('darb_token')
localStorage.removeItem('darb_supervisor')
}

if (!response.ok) {
throw new Error(
data?.message || `حدث خطأ في الاتصال ${response.status}`
)
}

return data
}