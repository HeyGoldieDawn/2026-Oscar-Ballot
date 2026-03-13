import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Nav from './components/Nav'
import Home from './pages/Home'
import Ballot from './pages/Ballot'
import CategoryDetail from './pages/CategoryDetail'
import MyBallot from './pages/MyBallot'
import HouseholdView from './pages/HouseholdView'
import Scoreboard from './pages/Scoreboard'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-navy font-sans">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ballot" element={<Ballot />} />
          <Route path="/ballot/:id" element={<CategoryDetail />} />
          <Route path="/my-ballot" element={<MyBallot />} />
          <Route path="/household" element={<HouseholdView />} />
          <Route path="/scores" element={<Scoreboard />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
        <Nav />
      </div>
    </BrowserRouter>
  )
}
