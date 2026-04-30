import './App.css'

import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './components/Home.jsx'
import CityOverview from './components/CityOverview.jsx'
import ChatPage from './components/Chatpage.jsx'

export default function App() {
  const location = useLocation()

  return (
    <Routes location={location} key={location.pathname}>
      <Route path="/" element={<Home />} />
      <Route path="/stadsdelen" element={<CityOverview />} />
      <Route path="/stadsdelen/:districtId" element={<CityOverview />} />
      <Route path="/chatpagina" element={<ChatPage />} />
    </Routes>
  )
}

