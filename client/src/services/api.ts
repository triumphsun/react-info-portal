import axios from 'axios'
import { store } from '../store'
import { updateAccessToken, logout } from '../store/slices/authSlice'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const { accessToken } = store.getState().auth
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      const { refreshToken } = store.getState().auth
      if (refreshToken) {
        try {
          const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/refreshtoken`, {
            refreshToken,
          })
          const { accessToken } = response.data
          store.dispatch(updateAccessToken(accessToken))
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return api(originalRequest)
        } catch (refreshError) {
          store.dispatch(logout())
          return Promise.reject(refreshError)
        }
      }
    }
    return Promise.reject(error)
  },
)

export default api
