import apiRequest from './api'

export const getDrivers = () =>
apiRequest('/api/supervisor/drivers')

export const getDriverById = (id) =>
apiRequest(`/api/supervisor/drivers/${id}`)

export const addDriver = (data) =>
apiRequest('/api/supervisor/drivers', {
method: 'POST',
body: JSON.stringify(data)
})

export const updateDriver = (id, data) =>
apiRequest(`/api/supervisor/drivers/${id}`, {
method: 'PUT',
body: JSON.stringify(data)
})

export const updateDriverStatus = (id, data) =>
apiRequest(`/api/supervisor/drivers/${id}/status`, {
method: 'PATCH',
body: JSON.stringify(data)
})

export const resetDriverPassword = (id, data) =>
apiRequest(`/api/supervisor/drivers/${id}/reset-password`, {
method: 'POST',
body: JSON.stringify(data)
})

