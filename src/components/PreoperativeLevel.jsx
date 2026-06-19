import { useState } from 'react'
import { useGame } from '../context/useGame'
import { preoperativeCases, implantInventory, recommendedSpecs } from '../data/mockData'

export default function PreoperativeLevel() {
  const { state, dispatch } = useGame()
  const currentIndex = state.currentPreopIndex % preoperativeCases.length
  const currentCase = preoperativeCases[currentIndex]

  const [selectedImplant, setSelectedImplant] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  const isSpecMatch = (implant) => {
    return implant.diameter === currentCase.planSpec.diameter && implant.length === currentCase.planSpec.length
  }

  const isExpiringSoon = (implant) => implant.isExpiringSoon

  const getImplantStatus = (implant) => {
    const statuses = []
    if (!isSpecMatch(implant)) statuses.push('规格不符')
    if (isExpiringSoon(implant)) statuses.push(`临期(${implant.daysToExpiry}天)`)
    return statuses
  }

  const isCorrectChoice = (implant) => {
    return isSpecMatch(implant) && !isExpiringSoon(implant)
  }

  const handleSelectImplant = (implant) => {
    setSelectedImplant(implant)
  }

  const handleSubmit = () => {
    if (!selectedImplant) {
      setFeedback({
        success: false,
        message: '请先选择一个种植体！',
      })
      return
    }

    setSubmitted(true)
    const correct = isCorrectChoice(selectedImplant)
    const issues = []

    if (!isSpecMatch(selectedImplant)) {
      issues.push({
        type: 'spec_mismatch',
        description: `规格不符！医嘱要求${currentCase.planSpecText}，你选的是${selectedImplant.spec}`,
        reason: `该患者是${currentCase.zone}（${currentCase.toothName}），推荐规格范围是${recommendedSpecs[currentCase.zone].map((s) => `${s.diameter}×${s.length}`).join('、')}。选择的直径和长度与术前计划不匹配，可能导致植入后稳定性不足或修复困难。`,
      })
    }

    if (isExpiringSoon(selectedImplant)) {
      issues.push({
        type: 'expiring',
        description: `产品临期！距离有效期仅剩${selectedImplant.daysToExpiry}天`,
        reason: '根据《医疗器械监督管理条例》，临期产品（距效期不足3个月）需谨慎使用，优先使用远期产品。手术日期距离效期过近，万一需要复诊或补发配件可能面临产品过期的风险。建议优先选择有效期在1年以上的产品。',
      })
    }

    dispatch({ type: 'ADD_SCORE', payload: { level: 'preoperative', isCorrect: correct } })

    if (!correct) {
      dispatch({
        type: 'ADD_WRONG_QUESTION',
        payload: {
          id: currentCase.id,
          level: 'preoperative',
          title: `${currentCase.patientName} ${currentCase.toothName}术前领用`,
          errors: issues.map((i) => i.description),
          lastError: issues.map((i) => i.reason).join('\n\n'),
        },
      })
    }

    if (correct) {
      setFeedback({
        success: true,
        message: '🎉 完美！规格匹配且在有效期内，患者可以放心使用！',
        details: null,
      })
    } else {
      setFeedback({
        success: false,
        message: '⚠️ 选择有问题，请查看以下原因：',
        details: issues,
      })
    }
  }

  const handleNext = () => {
    dispatch({ type: 'NEXT_PREOP' })
    setSelectedImplant(null)
    setFeedback(null)
    setSubmitted(false)
  }

  const handleBack = () => {
    dispatch({ type: 'RESET_LEVEL' })
  }

  return (
    <div className="level-container preoperative-level">
      <div className="level-header">
        <button className="back-btn" onClick={handleBack}>
          ← 返回关卡选择
        </button>
        <div className="level-info">
          <h2>🏥 术前领用关 - 第 {currentIndex + 1} 题</h2>
          <span className="progress-badge">{currentIndex + 1}/{preoperativeCases.length}</span>
        </div>
      </div>

      <div className="preop-content">
        <div className="case-card">
          <h3>📋 患者预约信息 & 医生医嘱</h3>
          <div className="patient-info">
            <div className="info-row">
              <div className="info-item">
                <span className="info-label">患者姓名</span>
                <span className="info-value">{currentCase.patientName}</span>
              </div>
              <div className="info-item">
                <span className="info-label">年龄/性别</span>
                <span className="info-value">{currentCase.age}岁 / {currentCase.gender}</span>
              </div>
            </div>
            <div className="info-row">
              <div className="info-item">
                <span className="info-label">预约日期</span>
                <span className="info-value">{currentCase.appointmentDate}</span>
              </div>
              <div className="info-item">
                <span className="info-label">主治医生</span>
                <span className="info-value">{currentCase.doctor}</span>
              </div>
            </div>
            <div className="info-row highlight">
              <div className="info-item">
                <span className="info-label">🦷 牙位</span>
                <span className="info-value big">
                  {currentCase.toothName}（{currentCase.toothPosition}）
                </span>
              </div>
            </div>
            <div className="info-row highlight-green">
              <div className="info-item">
                <span className="info-label">📏 计划规格</span>
                <span className="info-value big bold">{currentCase.planSpecText}</span>
              </div>
            </div>
            <div className="info-note">
              <span className="note-label">📝 备注：</span>
              <span>{currentCase.note}</span>
            </div>
          </div>
          <div className="zone-tip">
            <p>💡 <strong>{currentCase.zone}推荐规格参考：</strong></p>
            <div className="spec-options">
              {recommendedSpecs[currentCase.zone].map((s, i) => (
                <span key={i} className="spec-chip">{s.diameter} × {s.length}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="inventory-section">
          <h3>🏪 库存种植体（请选择最合适的一个）</h3>
          <div className="inventory-grid">
            {implantInventory.map((implant) => {
              const statuses = getImplantStatus(implant)
              const isSelected = selectedImplant?.id === implant.id
              return (
                <div
                  key={implant.id}
                  className={`implant-card ${isSelected ? 'selected' : ''} ${
                    submitted ? (isCorrectChoice(implant) ? 'card-correct' : statuses.length > 0 ? 'card-wrong' : '') : ''
                  }`}
                  onClick={() => !submitted && handleSelectImplant(implant)}
                >
                  <div className="implant-brand">{implant.brandName}</div>
                  <div className="implant-spec">{implant.spec}</div>
                  <div className="implant-batch">批号：{implant.batchNumber}</div>
                  <div className={`implant-expiry ${isExpiringSoon(implant) ? 'expiry-warning' : ''}`}>
                    有效期：{implant.expiryDate}
                    {isExpiringSoon(implant) && <span className="expiry-badge">⚠️ 临期{implant.daysToExpiry}天</span>}
                  </div>
                  {statuses.length > 0 && (
                    <div className="implant-statuses">
                      {statuses.map((s, i) => (
                        <span key={i} className={`status-tag ${s.includes('规格') ? 'tag-red' : 'tag-yellow'}`}>
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  {submitted && isSelected && isCorrectChoice(implant) && (
                    <div className="select-feedback correct">✅ 正确选择</div>
                  )}
                  {submitted && isSelected && !isCorrectChoice(implant) && (
                    <div className="select-feedback wrong">❌ 有问题</div>
                  )}
                </div>
              )
            })}
          </div>

          {!submitted ? (
            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={!selectedImplant}
            >
              ✅ 确认领用
            </button>
          ) : (
            <div className="submit-actions">
              {feedback && (
                <div className={`feedback-banner ${feedback.success ? 'success' : 'warning'}`}>
                  <p className="feedback-main">{feedback.message}</p>
                  {feedback.details && feedback.details.length > 0 && (
                    <div className="issue-details">
                      {feedback.details.map((issue, idx) => (
                        <div key={idx} className="issue-item">
                          <div className="issue-title">❌ {issue.description}</div>
                          <div className="issue-reason">📖 {issue.reason}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <button className="next-btn" onClick={handleNext}>
                下一题 →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
