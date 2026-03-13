import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import React from 'react'
import { RootState } from '../store'

const Home: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth)

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Home</h1>
      </div>
      <div
        style={{
          marginBottom: '20px',
          padding: '15px',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
        }}
      >
        <h3>Welcome back, {user?.username}!</h3>
        <p>You are now logged in to the protected portal.</p>
      </div>
      <div
        style={{
          marginBottom: '20px',
          padding: '15px 15px 30px 15px',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
        }}
      >
        <h3>Available Actions</h3>
        {user?.roles.includes('ROLE_SYSADMIN') && (
          <div style={{ marginTop: '20px' }}>
            <Link to="/accessControl" className="btn btn-primary">
              Access Control
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default Home
