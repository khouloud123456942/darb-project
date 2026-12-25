import apiRequest from './api'

export const getBuses = () =>
apiRequest('/api/supervisor/buses')

export const addBus = (data) =>
apiRequest('/api/supervisor/buses', {
method: 'POST',
body: JSON.stringify(data)
})

export const updateBus = (id, data) =>
apiRequest(`/api/supervisor/buses/${id}`, {
method: 'PUT',
body: JSON.stringify(data)
})

export const updateBusStatus = (id, data) =>
apiRequest(`/api/supervisor/buses/${id}/status`, {
method: 'PATCH',
body: JSON.stringify(data)
})

export const attachDriver = (id, data) =>
apiRequest(`/api/supervisor/buses/${id}/driver`, {
method: 'PATCH',
body: JSON.stringify(data)
})

export const detachDriver = (id) =>
apiRequest(`/api/supervisor/buses/${id}/driver`, {
method: 'DELETE'
})

export const attachLine = (id, data) =>
apiRequest(`/api/supervisor/buses/${id}/line`, {
method: 'PATCH',
body: JSON.stringify(data)
})

