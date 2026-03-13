import React, { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Navigate } from 'react-router-dom'
import api from '../services/api'
import { setCredentials } from '../store/slices/authSlice'
import { RootState } from '../store'

const Welcome: React.FC = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isAuthenticated } = useSelector((state: RootState) => state.auth)

  if (isAuthenticated) {
    return <Navigate to="/home" />
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await api.post('/auth/login', { username, password })
      dispatch(
        setCredentials({
          user: {
            id: response.data.id,
            username: response.data.username,
            email: response.data.email,
            roles: response.data.roles,
          },
          accessToken: response.data.token,
          refreshToken: response.data.refreshToken,
        }),
      )
      navigate('/home')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed')
    }
  }

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      const response = await api.post('/auth/google', { idToken: credentialResponse.credential })
      dispatch(
        setCredentials({
          user: {
            id: response.data.id,
            username: response.data.username,
            email: response.data.email,
            roles: response.data.roles,
          },
          accessToken: response.data.token,
          refreshToken: response.data.refreshToken,
        }),
      )
      navigate('/home')
    } catch (err: any) {
      setError(err.response?.data || 'Google Login failed')
    }
  }

  return (
    <div className="container">
      <h1>Welcome to our Application</h1>
      <div style={{ display: 'flex', gap: '40px' }}>
        <div style={{ flex: 1 }}>
          <h3>Login with Credentials</h3>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Login
            </button>
          </form>
        </div>
        <div style={{ flex: 1, borderLeft: '1px solid #ddd', paddingLeft: '40px' }}>
          <h3>Or use Social Login</h3>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google Login Failed')}
          />
        </div>
      </div>
    </div>
  )
}

export default Welcome
