import apiRequest from './api'

export const getPassengers = () =>
apiRequest('/api/user')

export const getPassengerById = (id) =>
apiRequest(`/api/user/${id}`)

