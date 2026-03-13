import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

interface UserDto {
  id: number
  username: string
  email: string
  description: string
  enabled: boolean
  roles: string[]
}

interface RoleDto {
  id: number
  name: string
  description: string
  enabled: boolean
}

const AccessControlPanel: React.FC = () => {
  const [users, setUsers] = useState<UserDto[]>([])
  const [roles, setRoles] = useState<RoleDto[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [showAddRoleForm, setShowAddRoleForm] = useState(false)
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users')

  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    description: '',
    roles: ['ROLE_USER'],
  })

  const [newRole, setNewRole] = useState({
    name: '',
    description: '',
  })

  const [editingUser, setEditingUser] = useState<UserDto | null>(null)
  const [editingRoles, setEditingRoles] = useState<string[]>([])
  const [editForm, setEditForm] = useState({ email: '', description: '' })

  const formatRole = (roleName: string) => roleName.replace(/^ROLE_/, '')

  const fetchData = async () => {
    try {
      const [usersRes, rolesRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/roles')
      ])
      setUsers(usersRes.data)
      setRoles(rolesRes.data)
    } catch (err) {
      console.error('Failed to fetch data', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/admin/users', newUser)
      setShowAddForm(false)
      setNewUser({ username: '', email: '', password: '', description: '', roles: ['ROLE_USER'] })
      fetchData()
    } catch (err: any) {
      alert(`Failed to create user: ${err.response?.data || err.message}`)
    }
  }

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const roleToCreate = {
        ...newRole,
        name: newRole.name.toUpperCase().startsWith('ROLE_') 
          ? newRole.name.toUpperCase() 
          : `ROLE_${newRole.name.toUpperCase()}`
      }
      await api.post('/admin/roles', roleToCreate)
      setShowAddRoleForm(false)
      setNewRole({ name: '', description: '' })
      fetchData()
    } catch (err: any) {
      alert(`Failed to create role: ${err.response?.data || err.message}`)
    }
  }

  const handleToggleRoleEnabled = async (role: RoleDto) => {
    try {
      await api.put(`/admin/roles/${role.id}`, {
        ...role,
        enabled: !role.enabled
      })
      fetchData()
    } catch (err) {
      alert('Failed to update role')
    }
  }

  const handleUpdateRoleDescription = async (role: RoleDto) => {
    const newDesc = prompt('Enter new description:', role.description)
    if (newDesc === null) return
    try {
      await api.put(`/admin/roles/${role.id}`, {
        ...role,
        description: newDesc
      })
      fetchData()
    } catch (err) {
      alert('Failed to update role description')
    }
  }

  const handleToggleRole = (role: string) => {
    setNewUser((prev) => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter((r) => r !== role)
        : [...prev.roles, role],
    }))
  }

  const handleToggleEnabled = async (user: UserDto) => {
    try {
      await api.put(`/admin/users/${user.id}`, {
        ...user,
        enabled: !user.enabled
      })
      fetchData()
    } catch (err) {
      alert('Failed to update user')
    }
  }

  const handleEditUser = (user: UserDto) => {
    setEditingUser(user)
    setEditingRoles(user.roles)
    setEditForm({ email: user.email, description: user.description })
  }

  const handleToggleEditingRole = (roleName: string) => {
    setEditingRoles((prev) =>
      prev.includes(roleName)
        ? prev.filter(r => r !== roleName)
        : [...prev, roleName]
    )
  }

  const handleSaveUser = async () => {
    if (!editingUser) return
    try {
      await api.put(`/admin/users/${editingUser.id}`, {
        ...editingUser,
        email: editForm.email,
        description: editForm.description,
        roles: editingRoles
      })
      setEditingUser(null)
      fetchData()
    } catch (err: any) {
      alert(`Failed to update user: ${err.response?.data || err.message}`)
    }
  }

  if (loading) return <div className="container">Loading...</div>

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Access Control</h1>
        <Link to="/home" className="btn btn-secondary">
          Back to Home
        </Link>
      </div>

      <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)' }}>
        <button
          onClick={() => setActiveTab('users')} 
          style={{
            padding: '10px 20px',
            border: 'none',
            background: activeTab === 'users' ? 'var(--tab-active-bg)' : 'transparent', 
            color: activeTab === 'users' ? 'var(--tab-text)' : 'var(--text-color)',
            cursor: 'pointer',
          }}
        >
          Users
        </button>
        <button
          onClick={() => setActiveTab('roles')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: activeTab === 'roles' ? 'var(--tab-active-bg)' : 'transparent',
            color: activeTab === 'roles' ? 'var(--tab-text)' : 'var(--text-color)',
            cursor: 'pointer',
          }}
        >
          Roles
        </button>
      </div>

      {activeTab === 'users' ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>User Management</h2>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="btn btn-primary"
            >
              {showAddForm ? 'Cancel' : 'Add New User'}
            </button>
          </div>

          {showAddForm && (
            <div
              style={{
                padding: '20px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                marginTop: '20px',
                marginBottom: '20px',
              }}
            >
              <h3>Create New User</h3>
              <form onSubmit={handleCreateUser}>
                <input
                  placeholder="Username"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                />
                <input
                  placeholder="Description"
                  value={newUser.description}
                  onChange={(e) => setNewUser({ ...newUser, description: e.target.value })}
                />
                <div style={{ marginBottom: '15px' }}>
                  {roles.map(role => (
                    <label key={role.id} style={{ marginRight: '15px' }}>
                      <input
                        type="checkbox"
                        disabled={!role.enabled}
                        checked={newUser.roles.includes(role.name)}
                        onChange={() => handleToggleRole(role.name)}
                        style={{ display: 'inline', width: 'auto', marginBottom: 0 }}
                      />{' '}
                      {formatRole(role.name)} {!role.enabled && '(Disabled)'}
                    </label>
                  ))}
                </div>
                <button type="submit" className="btn btn-primary">
                  Create User
                </button>
              </form>
            </div>
          )}

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Roles</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.username}</td>
                  <td>
                    {editingUser?.id === user.id ? (
                      <input
                        value={editForm.email}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        style={{ marginBottom: 0 }}
                      />
                    ) : (
                      user.email
                    )}
                  </td>
                  <td>
                    {editingUser?.id === user.id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        {roles.map(r => (
                          <label key={r.id} style={{ fontSize: '12px' }}>
                            <input 
                              type="checkbox" 
                              checked={editingRoles.includes(r.name)}
                              onChange={() => handleToggleEditingRole(r.name)}
                              disabled={!r.enabled && !user.roles.includes(r.name)}
                              style={{ display: 'inline', width: 'auto', marginBottom: 0 }}
                            /> {formatRole(r.name)}
                          </label>
                        ))}
                      </div>
                    ) : (
                      user.roles.map(formatRole).join(', ')
                    )}
                  </td>
                  <td>
                    {editingUser?.id === user.id ? (
                      <input
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        style={{ marginBottom: 0 }}
                      />
                    ) : (
                      user.description
                    )}
                  </td>
                  <td style={{ color: user.enabled ? 'green' : 'red' }}>
                    {user.enabled ? 'Enabled' : 'Disabled'}
                  </td>
                  <td>
                    {editingUser?.id === user.id ? (
                      <>
                        <button
                          onClick={handleSaveUser}
                          className="btn btn-primary"
                          style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingUser(null)}
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleToggleEnabled(user)}
                          className={`btn ${user.enabled ? 'btn-danger' : 'btn-primary'}`}
                          style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                        >
                          {user.enabled ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          onClick={() => handleEditUser(user)}
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                        >
                          Edit
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Role Management</h2>
            <button
              onClick={() => setShowAddRoleForm(!showAddRoleForm)}
              className="btn btn-primary"
            >
              {showAddRoleForm ? 'Cancel' : 'Add New Role'}
            </button>
          </div>

          {showAddRoleForm && (
            <div
              style={{
                padding: '20px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                marginTop: '20px',
                marginBottom: '20px',
              }}
            >
              <h3>Create New Role</h3>
              <form onSubmit={handleCreateRole}>
                <input
                  placeholder="Role Name (e.g. GUEST)"
                  value={newRole.name}
                  onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                  required
                />
                <input
                  placeholder="Description"
                  value={newRole.description}
                  onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                />
                <button type="submit" className="btn btn-primary">
                  Create Role
                </button>
              </form>
            </div>
          )}

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr key={role.id}>
                  <td>{role.id}</td>
                  <td>{formatRole(role.name)}</td>
                  <td>{role.description}</td>
                  <td style={{ color: role.enabled ? 'green' : 'red' }}>
                    {role.enabled ? 'Enabled' : 'Disabled'}
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleRoleEnabled(role)}
                      className={`btn ${role.enabled ? 'btn-danger' : 'btn-primary'}`}
                      style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                    >
                      {role.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      onClick={() => handleUpdateRoleDescription(role)}
                      className="btn btn-secondary"
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                    >
                      Edit Desc
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  )
}

export default AccessControlPanel
