import { useState } from 'react'
import { useGame } from '../context/useGame'
import { levelLabels } from '../constants'
import { inboundPackages, preoperativeCases, riskNotifications, tracePatientRecords } from '../data/mockData'

const levelLabelMap = levelLabels

export default function WrongPage() {
  const { state, dispatch } = useGame()
  const { wrongQuestions } = state
  const [expandedId, setExpandedId] = useState(null)
  const [filterLevel, setFilterLevel] = useState('all')

  const filteredQuestions = filterLevel === 'all'
    ? wrongQuestions
    : wrongQuestions.filter((q) => q.level === filterLevel)

  const toggleExpand = (id, level) => {
    const key = `${id}-${level}`
    setExpandedId(expandedId === key ? null : key)
  }

  const getQuestionDetail = (q) => {
    if (q.level === 'inbound') {
      const pkg = inboundPackages.find((p) => p.id === q.id)
      if (!pkg) return null
      return (
        <div className="wrong-detail">
          <p><strong>产品：</strong>{pkg.productName}</p>
          <p><strong>正确批号：</strong><code>{pkg.correctAnswer.batchNumber}</code></p>
          <p><strong>正确规格：</strong><code>{pkg.correctAnswer.spec}</code></p>
          <p><strong>正确有效期：</strong><code>{pkg.correctAnswer.expiryDate}</code></p>
          <p><strong>正确供应商：</strong><code>{pkg.correctAnswer.supplier}</code></p>
        </div>
      )
    }
    if (q.level === 'preoperative') {
      const c = preoperativeCases.find((p) => p.id === q.id)
      if (!c) return null
      return (
        <div className="wrong-detail">
          <p><strong>患者：</strong>{c.patientName}</p>
          <p><strong>牙位：</strong>{c.toothName}</p>
          <p><strong>计划规格：</strong><code>{c.planSpecText}</code></p>
          <p><strong>选择原则：</strong>规格必须匹配 + 非临期产品</p>
        </div>
      )
    }
    if (q.level === 'trace') {
      const r = riskNotifications.find((n) => n.id === q.id)
      if (!r) return null
      const affected = tracePatientRecords.filter((p) => r.affectedBatches.includes(p.batchNumber))
      return (
        <div className="wrong-detail">
          <p><strong>通知：</strong>{r.title}</p>
          <p><strong>风险批号：</strong>{r.affectedBatches.join('、')}</p>
          <p><strong>受影响患者：</strong></p>
          <ul>
            {affected.map((a) => (
              <li key={a.id}>{a.patientName} - 批号 {a.batchNumber}</li>
            ))}
          </ul>
        </div>
      )
    }
    return null
  }

  const removeWrong = (e, id, level) => {
    e.stopPropagation()
    dispatch({ type: 'REMOVE_WRONG_QUESTION', payload: { id, level } })
  }

  return (
    <div className="wrong-page">
      <div className="page-header">
        <h2>📝 错题本</h2>
        <p>做错的题目都会收集在这里，反复练习才能记牢哦~</p>
      </div>

      {wrongQuestions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-emoji">🎉</div>
          <h3>太棒了！还没有错题</h3>
          <p>继续保持，你已经是批号追溯小能手啦！</p>
        </div>
      ) : (
        <>
          <div className="filter-bar">
            <span>筛选：</span>
            <button
              className={`filter-btn ${filterLevel === 'all' ? 'active' : ''}`}
              onClick={() => setFilterLevel('all')}
            >
              全部 ({wrongQuestions.length})
            </button>
            {['inbound', 'preoperative', 'trace'].map((l) => {
              const count = wrongQuestions.filter((q) => q.level === l).length
              return (
                <button
                  key={l}
                  className={`filter-btn ${filterLevel === l ? 'active' : ''}`}
                  onClick={() => setFilterLevel(l)}
                  disabled={count === 0}
                >
                  {levelLabelMap[l]} ({count})
                </button>
              )
            })}
            {wrongQuestions.length > 0 && (
              <button
                className="filter-btn danger"
                onClick={() => {
                  if (confirm('确定要清空所有错题吗？')) {
                    dispatch({ type: 'CLEAR_WRONG_QUESTIONS' })
                  }
                }}
              >
                🗑️ 清空错题
              </button>
            )}
          </div>

          <div className="wrong-list">
            {filteredQuestions.map((q, idx) => {
              const key = `${q.id}-${q.level}`
              const isExpanded = expandedId === key
              return (
                <div
                  key={key}
                  className={`wrong-card ${isExpanded ? 'expanded' : ''}`}
                  onClick={() => toggleExpand(q.id, q.level)}
                >
                  <div className="wrong-card-header">
                    <span className="wrong-index">#{idx + 1}</span>
                    <span className="wrong-level-tag">{levelLabelMap[q.level]}</span>
                    <span className="wrong-title">{q.title}</span>
                    <span className="wrong-count" title="错误次数">
                      错 {q.errorCount} 次
                    </span>
                    <button
                      className="remove-btn"
                      onClick={(e) => removeWrong(e, q.id, q.level)}
                      title="移除此题"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="wrong-card-body">
                    <div className="errors-list">
                      {q.errors.map((err, i) => (
                        <div key={i} className="error-item">
                          <span className="error-icon">❌</span>
                          <span>{err}</span>
                        </div>
                      ))}
                    </div>
                    {isExpanded && (
                      <div className="expand-content">
                        <div className="divider" />
                        <h5>📌 题目详情 & 正确答案</h5>
                        {getQuestionDetail(q)}
                        <div className="last-error-section">
                          <h5>💡 知识点提示</h5>
                          <p className="last-error-text">{q.lastError}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="wrong-card-footer">
                    <span className="expand-hint">{isExpanded ? '点击收起 ↑' : '点击展开详情 ↓'}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
