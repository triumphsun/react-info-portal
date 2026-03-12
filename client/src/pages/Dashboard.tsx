import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { RootState } from '../store'
import { logout } from '../store/slices/authSlice'
import React from 'react'

const Dashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth)
  const dispatch = useDispatch()

  const formatRole = (roleName: string) => roleName.replace(/^ROLE_/, '')

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Dashboard</h1>
        <button onClick={() => dispatch(logout())} className="btn btn-secondary">Logout</button>
      </div>
      
      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #eee' }}>
        <h3>User Info</h3>
        <p><strong>Username:</strong> {user?.username}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Roles:</strong> {user?.roles.map(formatRole).join(', ')}</p>
      </div>

      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #eee' }}>
        <h3>Available Actions</h3>
      {user?.roles.includes('ROLE_ADMIN') && (
        <div style={{ marginTop: '20px' }}>
          <Link to="/admin" className="btn btn-primary">Go to Admin Panel</Link>
        </div>
      )}
      </div>
    </div>
  )
}

export default Dashboard
