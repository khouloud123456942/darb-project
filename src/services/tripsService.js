import apiRequest from './api'

export const getTrips = () =>
apiRequest('/api/supervisor/trips')

export const getTripsSummary = () =>
apiRequest('/api/supervisor/trips/summary')

export const getTripById = (id) =>
apiRequest(`/api/supervisor/trips/${id}`)
