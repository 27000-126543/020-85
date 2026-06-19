import { useGame } from '../context/useGame'

const levels = [
  {
    id: 'inbound',
    title: '入库关',
    emoji: '📦',
    description: '从包装标签中找出批号、规格、有效期，正确填写入库登记表',
    difficulty: '⭐ 入门',
    color: 'from-green-400 to-emerald-500',
    tips: '小心把生产日期当批号哦！',
  },
  {
    id: 'preoperative',
    title: '术前领用关',
    emoji: '🏥',
    description: '根据患者牙位和医嘱规格，从库存中选择合适的种植体',
    difficulty: '⭐⭐ 进阶',
    color: 'from-blue-400 to-cyan-500',
    tips: '注意临期产品和规格匹配！',
  },
  {
    id: 'trace',
    title: '追溯查询关',
    emoji: '🔍',
    description: '供应商发布风险批号后，从病例库中找出受影响患者',
    difficulty: '⭐⭐⭐ 挑战',
    color: 'from-purple-400 to-pink-500',
    tips: '仔细核对每一条记录的批号！',
  },
]

export default function LevelSelect() {
  const { state, dispatch } = useGame()
  const { score } = state

  const getProgress = (levelId) => {
    const ls = score.levelScores[levelId]
    if (ls.total === 0) return 0
    return Math.round((ls.correct / ls.total) * 100)
  }

  return (
    <div className="level-select">
      <div className="welcome-banner">
        <h2>👋 欢迎参加种植体批号追溯培训！</h2>
        <p>选择一个关卡开始练习，三关全通过就能成为合格的追溯小能手哦～</p>
      </div>

      <div className="level-cards">
        {levels.map((level) => (
          <div
            key={level.id}
            className={`level-card bg-gradient-to-br ${level.color}`}
            onClick={() => dispatch({ type: 'SET_LEVEL', payload: level.id })}
          >
            <div className="level-card-header">
              <span className="level-emoji">{level.emoji}</span>
              <span className="level-difficulty">{level.difficulty}</span>
            </div>
            <h3 className="level-title">{level.title}</h3>
            <p className="level-description">{level.description}</p>
            <div className="level-progress">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${getProgress(level.id)}%` }}
                />
              </div>
              <span className="progress-text">
                {score.levelScores[level.id].correct}/{score.levelScores[level.id].total} 正确率
                {getProgress(level.id) > 0 ? ` ${getProgress(level.id)}%` : ''}
              </span>
            </div>
            <div className="level-tip">💡 {level.tips}</div>
            <button className="start-btn">
              {score.levelScores[level.id].total > 0 ? '继续练习 →' : '开始闯关 →'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
