import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { RootState } from '../store'
import { logout } from '../store/slices/authSlice'
import ThemeSwitcher from './ThemeSwitcher'

const Header: React.FC = () => {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [showProfile, setShowAddProfile] = useState(false)

  const handleLogout = () => {
    dispatch(logout())
    setShowAddProfile(false)
    navigate('/')
  }

  const formatRole = (roleName: string) => roleName.replace(/^ROLE_/, '')

  return (
    <header className="header">
      <div className="header-left">
        <Link
          to="/"
          style={{
            textDecoration: 'none',
            color: 'inherit',
            fontWeight: 'bold',
            fontSize: '1.2rem',
          }}
        >
          Portal
        </Link>
      </div>

      <div className="header-right">
        <ThemeSwitcher />

        {isAuthenticated && user && (
          <div style={{ position: 'relative' }}>
            {/* eslint-disable-next-line react/button-has-type */}
            <button onClick={() => setShowAddProfile(!showProfile)} className="btn btn-primary">
              👤 {user.username}
            </button>

            {showProfile && (
              <>
                <div className="modal-overlay" onClick={() => setShowAddProfile(false)} />
                <div className="profile-modal">
                  <h3 style={{ marginTop: 0 }}>User Profile</h3>
                  <p>
                    <strong>Username:</strong> {user.username}
                  </p>
                  <p>
                    <strong>Email:</strong> {user.email}
                  </p>
                  <p>
                    <strong>Roles:</strong> {user.roles.map(formatRole).join(', ')}
                  </p>
                  <hr
                    style={{
                      border: '0',
                      borderTop: '1px solid var(--border-color)',
                      margin: '15px 0',
                    }}
                  />
                  <button 
                    onClick={handleLogout}
                    className="btn btn-danger"
                    style={{ width: '100%' }}
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  )
}

export default Header
