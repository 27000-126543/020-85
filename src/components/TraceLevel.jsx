import { useState, useMemo } from 'react'
import { useGame } from '../context/useGame'
import { riskNotifications, tracePatientRecords } from '../data/mockData'

export default function TraceLevel() {
  const { state, dispatch } = useGame()
  const currentIndex = state.currentRiskIndex % riskNotifications.length
  const currentRisk = riskNotifications[currentIndex]

  const [selectedPatients, setSelectedPatients] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [generatedList, setGeneratedList] = useState(false)

  const affectedPatientIds = useMemo(() => {
    return tracePatientRecords
      .filter((r) => currentRisk.affectedBatches.includes(r.batchNumber))
      .map((r) => r.id)
  }, [currentRisk])

  const togglePatient = (patientId) => {
    if (submitted) return
    setSelectedPatients((prev) =>
      prev.includes(patientId)
        ? prev.filter((id) => id !== patientId)
        : [...prev, patientId]
    )
  }

  const isCorrectSelection = () => {
    if (selectedPatients.length !== affectedPatientIds.length) return false
    return (
      selectedPatients.every((id) => affectedPatientIds.includes(id)) &&
      affectedPatientIds.every((id) => selectedPatients.includes(id))
    )
  }

  const handleSubmit = () => {
    setSubmitted(true)
    const correct = isCorrectSelection()

    const errors = []
    const missed = affectedPatientIds.filter((id) => !selectedPatients.includes(id))
    const extra = selectedPatients.filter((id) => !affectedPatientIds.includes(id))

    if (missed.length > 0) {
      errors.push({
        type: 'missed',
        description: `漏选了 ${missed.length} 位受影响患者`,
        patients: missed.map((id) => tracePatientRecords.find((p) => p.id === id)),
      })
    }
    if (extra.length > 0) {
      errors.push({
        type: 'extra',
        description: `多选了 ${extra.length} 位不受影响的患者`,
        patients: extra.map((id) => tracePatientRecords.find((p) => p.id === id)),
      })
    }

    dispatch({ type: 'ADD_SCORE', payload: { level: 'trace', isCorrect: correct } })

    if (!correct) {
      dispatch({
        type: 'ADD_WRONG_QUESTION',
        payload: {
          id: currentRisk.id,
          level: 'trace',
          title: currentRisk.title,
          errors: errors.map((e) => e.description),
          lastError: `受影响批号：${currentRisk.affectedBatches.join('、')}。共影响${affectedPatientIds.length}位患者。`,
        },
      })
    }

    if (correct) {
      setFeedback({
        success: true,
        message: `🎉 太棒了！准确找出了全部 ${affectedPatientIds.length} 位受影响患者！`,
        errors: [],
      })
    } else {
      setFeedback({
        success: false,
        message: `⚠️ 还差一点！正确答案是 ${affectedPatientIds.length} 位，你选了 ${selectedPatients.length} 位。`,
        errors,
      })
    }
  }

  const handleGenerateList = () => {
    setGeneratedList(true)
  }

  const handleNext = () => {
    dispatch({ type: 'NEXT_RISK' })
    setSelectedPatients([])
    setFeedback(null)
    setSubmitted(false)
    setGeneratedList(false)
  }

  const handleBack = () => {
    dispatch({ type: 'RESET_LEVEL' })
  }

  const getRowStatus = (patient) => {
    const isAffected = currentRisk.affectedBatches.includes(patient.batchNumber)
    const isSelected = selectedPatients.includes(patient.id)
    if (!submitted) {
      return isSelected ? 'selected' : ''
    }
    if (isAffected && isSelected) return 'correct'
    if (isAffected && !isSelected) return 'missed'
    if (!isAffected && isSelected) return 'wrong'
    return ''
  }

  const finalListPatients = submitted && feedback?.success
    ? selectedPatients.map((id) => tracePatientRecords.find((p) => p.id === id))
    : affectedPatientIds.map((id) => tracePatientRecords.find((p) => p.id === id))

  return (
    <div className="level-container trace-level">
      <div className="level-header">
        <button className="back-btn" onClick={handleBack}>
          ← 返回关卡选择
        </button>
        <div className="level-info">
          <h2>🔍 追溯查询关 - 第 {currentIndex + 1} 题</h2>
          <span className="progress-badge">{currentIndex + 1}/{riskNotifications.length}</span>
        </div>
      </div>

      <div className="trace-content">
        <div className={`risk-notice ${currentRisk.level.includes('二') ? 'risk-high' : 'risk-medium'}`}>
          <div className="risk-header">
            <span className="risk-icon">{currentRisk.level.includes('二') ? '🚨' : '📢'}</span>
            <div>
              <h3>{currentRisk.title}</h3>
              <p className="risk-meta">
                发布日期：{currentRisk.issueDate} | 级别：<strong>{currentRisk.level}</strong>
              </p>
            </div>
          </div>
          <div className="risk-body">
            <p className="risk-reason">📋 {currentRisk.reason}</p>
            <div className="risk-batches">
              <span className="batches-label">⚠️ 风险批号：</span>
              <div className="batches-list">
                {currentRisk.affectedBatches.map((b, i) => (
                  <span key={i} className="batch-tag">{b}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="records-section">
          <div className="section-header">
            <h3>📚 种植病例记录（找出使用了风险批号的患者）</h3>
            <div className="selected-count">
              已选：<span className="count-num">{selectedPatients.length}</span> 位
            </div>
          </div>

          <div className="table-wrapper">
            <table className="records-table">
              <thead>
                <tr>
                  <th className="col-check">选择</th>
                  <th>患者</th>
                  <th>电话</th>
                  <th>手术日期</th>
                  <th>牙位</th>
                  <th>品牌</th>
                  <th className="col-batch">批号</th>
                  <th>规格</th>
                  <th>医生</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                {tracePatientRecords.map((patient) => {
                  const status = getRowStatus(patient)
                  const isRisk = currentRisk.affectedBatches.includes(patient.batchNumber)
                  return (
                    <tr
                      key={patient.id}
                      className={`record-row ${status} ${isRisk && submitted ? 'row-highlight' : ''}`}
                      onClick={() => togglePatient(patient.id)}
                    >
                      <td className="col-check">
                        <div className={`checkbox-custom ${selectedPatients.includes(patient.id) ? 'checked' : ''}`}>
                          {selectedPatients.includes(patient.id) && '✓'}
                        </div>
                      </td>
                      <td><strong>{patient.patientName}</strong></td>
                      <td>{patient.phone}</td>
                      <td>{patient.surgeryDate}</td>
                      <td>{patient.toothPosition}</td>
                      <td>{patient.brandName}</td>
                      <td className={`col-batch ${isRisk ? 'batch-risk' : ''}`}>
                        {patient.batchNumber}
                        {isRisk && <span className="risk-dot">🔴</span>}
                      </td>
                      <td>{patient.spec}</td>
                      <td>{patient.doctor}</td>
                      <td>
                        <span className={`status-label ${
                          patient.status === '已完成修复' ? 'status-done' :
                          patient.status === '骨结合期' ? 'status-bone' : 'status-fix'
                        }`}>
                          {patient.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {!submitted ? (
            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={selectedPatients.length === 0}
            >
              ✅ 确认筛选结果
            </button>
          ) : (
            <div className="submit-actions">
              {feedback && (
                <div className={`feedback-banner ${feedback.success ? 'success' : 'warning'}`}>
                  <p className="feedback-main">{feedback.message}</p>
                  {feedback.errors && feedback.errors.length > 0 && (
                    <div className="issue-details">
                      {feedback.errors.map((err, idx) => (
                        <div key={idx} className="issue-item">
                          <div className="issue-title">
                            {err.type === 'missed' ? '⚠️ ' : '❌ '}{err.description}
                          </div>
                          <div className="issue-patients">
                            {err.patients.map((p, i) => (
                              <span key={i} className="patient-chip">
                                {p?.patientName}（批号：{p?.batchNumber}）
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(feedback?.success || feedback?.errors) && !generatedList && (
                <button className="generate-btn" onClick={handleGenerateList}>
                  📄 生成复查名单
                </button>
              )}

              {generatedList && (
                <div className="recall-list">
                  <div className="list-header">
                    <h4>📋 患者复查通知名单</h4>
                    <span className="list-date">生成日期：2026-06-20</span>
                  </div>
                  <table className="list-table">
                    <thead>
                      <tr>
                        <th>序号</th>
                        <th>患者姓名</th>
                        <th>联系电话</th>
                        <th>手术日期</th>
                        <th>使用批号</th>
                        <th>当前状态</th>
                        <th>处理建议</th>
                      </tr>
                    </thead>
                    <tbody>
                      {finalListPatients.map((p, i) => (
                        <tr key={p.id}>
                          <td>{i + 1}</td>
                          <td>{p.patientName}</td>
                          <td>{p.phone}</td>
                          <td>{p.surgeryDate}</td>
                          <td className="col-batch">{p.batchNumber}</td>
                          <td>{p.status}</td>
                          <td className="suggestion">
                            建议1周内返院复查，拍摄CBCT评估骨结合情况
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="list-footer">
                    <p>📌 护士长确认：__________ &nbsp;&nbsp;&nbsp; 日期：__________</p>
                  </div>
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
