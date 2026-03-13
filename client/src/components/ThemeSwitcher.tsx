import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../store'
import { toggleTheme } from '../store/slices/themeSlice'

const ThemeSwitcher: React.FC = () => {
  const dispatch = useDispatch()
  const mode = useSelector((state: RootState) => state.theme.mode)

  return (
    <div className="theme-toggle">
      <button onClick={() => dispatch(toggleTheme())} className="btn btn-secondary">
        {mode === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
      </button>
    </div>
  )
}

export default ThemeSwitcher
