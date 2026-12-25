import { apiRequest } from './api'

export const supervisorRegister = (data) =>
apiRequest('/api/supervisor/register', {
method: 'POST',
body: JSON.stringify(data)
})

export const supervisorLogin = (data) =>
apiRequest('/api/supervisor/login', {
method: 'POST',
body: JSON.stringify(data)
})

export const getCurrentSupervisor = () =>
apiRequest('/api/supervisor/me')

