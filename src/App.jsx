import GameProvider from './context/GameContext'
import { useGame } from './context/useGame'
import NavBar from './components/NavBar'
import PracticePage from './pages/PracticePage'
import WrongPage from './pages/WrongPage'
import ScorePage from './pages/ScorePage'
import './App.css'

function AppContent() {
  const { state } = useGame()
  const { currentPage } = state

  return (
    <div className="app">
      <NavBar />
      <main className="main-content">
        {currentPage === 'practice' && <PracticePage />}
        {currentPage === 'wrong' && <WrongPage />}
        {currentPage === 'score' && <ScorePage />}
      </main>
      <footer className="app-footer">
        <p>🦷 种植体批号追溯培训系统 · 适用于诊所新护士岗前培训和护士长抽查</p>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  )
}
