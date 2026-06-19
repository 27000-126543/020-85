import { useGame } from '../context/useGame'

const levelInfo = {
  inbound: { label: '📦 入库关', desc: '批号识别与入库登记' },
  preoperative: { label: '🏥 术前领用关', desc: '规格匹配与临期检查' },
  trace: { label: '🔍 追溯查询关', desc: '风险批号与患者追溯' },
}

export default function ScorePage() {
  const { state, dispatch } = useGame()
  const { score, wrongQuestions } = state

  const getGrade = (percentage) => {
    if (percentage >= 90) return { text: '优秀 🌟', color: 'grade-excellent', emoji: '🏆' }
    if (percentage >= 80) return { text: '良好', color: 'grade-good', emoji: '😊' }
    if (percentage >= 60) return { text: '及格', color: 'grade-pass', emoji: '💪' }
    return { text: '需加油', color: 'grade-fail', emoji: '📚' }
  }

  const totalPercentage = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0
  const grade = getGrade(totalPercentage)

  const levelResults = Object.entries(score.levelScores).map(([key, val]) => {
    const pct = val.total > 0 ? Math.round((val.correct / val.total) * 100) : 0
    return {
      level: key,
      ...val,
      percentage: pct,
      grade: getGrade(pct),
    }
  })

  const getAchievements = () => {
    const achievements = []
    if (score.total >= 10) {
      achievements.push({ icon: '🎯', title: '勤学好问', desc: '累计完成10道题' })
    }
    if (wrongQuestions.length === 0 && score.total >= 5) {
      achievements.push({ icon: '💎', title: '完美主义', desc: '保持零错题记录' })
    }
    if (totalPercentage === 100 && score.total >= 3) {
      achievements.push({ icon: '🔥', title: '满分达人', desc: '答题全对！' })
    }
    const allLevelsDone = Object.values(score.levelScores).every((s) => s.total >= 1)
    if (allLevelsDone) {
      achievements.push({ icon: '🌈', title: '全面发展', desc: '三关均已尝试' })
    }
    if (score.levelScores.inbound.correct >= 3) {
      achievements.push({ icon: '🏷️', title: '火眼金睛', desc: '入库关连续答对3题' })
    }
    if (score.levelScores.preoperative.correct >= 3) {
      achievements.push({ icon: '⚕️', title: '细心护士', desc: '术前领用关连续答对3题' })
    }
    if (score.levelScores.trace.correct >= 2) {
      achievements.push({ icon: '🔎', title: '追溯高手', desc: '追溯查询关连续答对2题' })
    }
    return achievements
  }

  const achievements = getAchievements()

  const handleReset = () => {
    if (confirm('确定要重置所有成绩和错题记录吗？')) {
      dispatch({ type: 'RESET_ALL' })
    }
  }

  return (
    <div className="score-page">
      <div className="page-header">
        <h2>🏆 我的成绩</h2>
        <p>查看学习进度和获得的成就吧~</p>
        {score.total > 0 && (
          <button className="reset-btn" onClick={handleReset}>
            🔄 重置成绩
          </button>
        )}
      </div>

      <div className="score-overview">
        <div className={`overview-card main-grade ${grade.color}`}>
          <div className="grade-emoji">{grade.emoji}</div>
          <div className="grade-info">
            <div className="grade-percentage">{totalPercentage}%</div>
            <div className="grade-label">综合评级</div>
            <div className="grade-text">{grade.text}</div>
          </div>
          <div className="grade-stats">
            <div className="stat-item">
              <span className="stat-num">{score.total}</span>
              <span className="stat-label">总题数</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-num correct">{score.correct}</span>
              <span className="stat-label">答对</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-num wrong">{score.total - score.correct}</span>
              <span className="stat-label">答错</span>
            </div>
          </div>
        </div>
      </div>

      <div className="level-scores">
        <h3 className="section-title">📊 各关成绩</h3>
        <div className="level-score-cards">
          {levelResults.map((lr) => (
            <div key={lr.level} className={`level-score-card ${lr.grade.color}`}>
              <div className="ls-header">
                <span className="ls-label">{levelInfo[lr.level].label}</span>
                <span className={`ls-grade ${lr.percentage === 0 ? 'dim' : ''}`}>
                  {lr.percentage === 0 ? '未开始' : `${lr.percentage}% ${lr.grade.emoji}`}
                </span>
              </div>
              <p className="ls-desc">{levelInfo[lr.level].desc}</p>
              <div className="ls-progress">
                <div className="progress-bar large">
                  <div
                    className="progress-fill"
                    style={{ width: `${lr.percentage}%` }}
                  />
                </div>
                <div className="ls-counts">
                  <span>✅ {lr.correct} 对</span>
                  <span>❌ {lr.total - lr.correct} 错</span>
                  <span>📝 共 {lr.total} 题</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {achievements.length > 0 && (
        <div className="achievements-section">
          <h3 className="section-title">🎖️ 获得成就</h3>
          <div className="achievements-grid">
            {achievements.map((a, i) => (
              <div key={i} className="achievement-card">
                <div className="achievement-icon">{a.icon}</div>
                <div className="achievement-info">
                  <div className="achievement-title">{a.title}</div>
                  <div className="achievement-desc">{a.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {score.total === 0 ? (
        <div className="empty-state">
          <div className="empty-emoji">🚀</div>
          <h3>还没有练习记录</h3>
          <p>快去练习页面闯关，开始你的培训之旅吧！</p>
          <button
            className="start-practice-btn"
            onClick={() => dispatch({ type: 'SET_PAGE', payload: 'practice' })}
          >
            开始练习 →
          </button>
        </div>
      ) : (
        <div className="encouragement-box">
          {totalPercentage >= 90 ? (
            <p>🌟 太厉害了！你已经完全掌握了批号追溯流程，可以放心上岗啦！护士长对你非常满意~</p>
          ) : totalPercentage >= 70 ? (
            <p>💪 进步很大！继续加油练习，把错题本里的题目再巩固一下就更完美了！</p>
          ) : (
            <p>📚 没关系，多练几遍就能掌握！建议把错题本里的题目反复看几遍，重点记忆批号格式和规格匹配规则。</p>
          )}
        </div>
      )}
    </div>
  )
}
