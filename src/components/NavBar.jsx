import { useGame } from '../context/useGame'

export default function NavBar() {
  const { state, dispatch } = useGame()
  const { currentPage } = state

  const navItems = [
    { id: 'practice', label: '🎯 练习', icon: '📚' },
    { id: 'wrong', label: '❌ 错题', icon: '📝', badge: state.wrongQuestions.length },
    { id: 'score', label: '🏆 成绩', icon: '📊' },
  ]

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="brand-icon">🦷</span>
        <div>
          <h1>种植体批号追溯</h1>
          <p className="brand-subtitle">新护士培训闯关游戏</p>
        </div>
      </div>
      <div className="nav-tabs">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-tab ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => dispatch({ type: 'SET_PAGE', payload: item.id })}
          >
            <span className="tab-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge > 0 && <span className="tab-badge">{item.badge}</span>}
          </button>
        ))}
      </div>
    </nav>
  )
}
