import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from './store'
import Welcome from './pages/Welcome'
import Home from './pages/Home.tsx'
import AccessControlPanel from './pages/AccessControlPanel'
import ProtectedRoute from './components/ProtectedRoute'
import Header from './components/Header'

function App() {
  const mode = useSelector((state: RootState) => state.theme.mode)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode)
  }, [mode])

  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Welcome />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/home" element={<Home />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
          <Route path="/accessControl" element={<AccessControlPanel />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
