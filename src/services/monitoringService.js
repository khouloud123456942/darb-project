import apiRequest from './api'

export const getLiveBuses = () =>
apiRequest('/api/supervisor/buses/live')

