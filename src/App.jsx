import './App.css'

import { Route, Routes } from 'react-router-dom'
import Home from './components/Home.jsx'
import CityOverview from './components/CityOverview.jsx'
import ChatPage from './components/Chatpage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/stadsdelen" element={<CityOverview />} />
      <Route path="/chatpagina" element={<ChatPage />} />
    </Routes>
  )
}

