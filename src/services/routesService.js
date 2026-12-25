import apiRequest from './api'

export const addStation = (data) =>
apiRequest('/api/bus_network/new', {
method: 'POST',
body: JSON.stringify(data)
})

