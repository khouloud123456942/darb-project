import apiRequest from './api'

export const getAttendance = () =>
apiRequest('/api/supervisor/attendance')

export const getTodayAttendance = () =>
apiRequest('/api/supervisor/attendance/today')
