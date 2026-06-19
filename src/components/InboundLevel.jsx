import { useState } from 'react'
import { useGame } from '../context/useGame'
import { inboundPackages, implantBrands } from '../data/mockData'

export default function InboundLevel() {
  const { state, dispatch } = useGame()
  const currentIndex = state.currentInboundIndex % inboundPackages.length
  const currentPkg = inboundPackages[currentIndex]
  const brand = implantBrands.find((b) => b.id === currentPkg.brandId)

  const [formData, setFormData] = useState({
    batchNumber: '',
    spec: '',
    expiryDate: '',
    manufacturer: brand?.name || '',
    supplier: '',
  })
  const [feedback, setFeedback] = useState(null)
  const [checkedFields, setCheckedFields] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
    if (checkedFields[field]) {
      const newChecked = { ...checkedFields }
      delete newChecked[field]
      setCheckedFields(newChecked)
    }
  }

  const checkField = (field) => {
    const correct = currentPkg.correctAnswer[field]
    const userValue = formData[field].trim()
    let isCorrect = false
    let errorInfo = null

    if (field === 'supplier' && userValue === '') {
      const missingError = currentPkg.commonErrors.find((e) => e.type === 'missing_supplier')
      errorInfo = missingError || { description: '供应商不能为空', hint: '请填写供应商信息' }
    } else if (userValue === correct) {
      isCorrect = true
    } else {
      const matchedError = currentPkg.commonErrors.find(
        (e) => e.wrongValue === userValue || (e.wrongValue === '' && field === 'supplier')
      )
      if (matchedError) {
        errorInfo = matchedError
      } else {
        errorInfo = {
          description: '填写不正确',
          hint: `请仔细核对包装标签上的${getFieldLabel(field)}`,
        }
      }
    }

    setCheckedFields({ ...checkedFields, [field]: { isCorrect, errorInfo } })
    return isCorrect
  }

  const getFieldLabel = (field) => {
    const labels = {
      batchNumber: '批号',
      spec: '规格',
      expiryDate: '有效期',
      manufacturer: '生产厂家',
      supplier: '供应商',
    }
    return labels[field] || field
  }

  const handleBlur = (field) => {
    if (formData[field] !== '' || field === 'supplier') {
      checkField(field)
    }
  }

  const handleSubmit = () => {
    const allFields = ['batchNumber', 'spec', 'expiryDate', 'manufacturer', 'supplier']
    let allCorrect = true
    const newChecked = {}
    const errors = []

    allFields.forEach((field) => {
      const correct = currentPkg.correctAnswer[field]
      const userValue = formData[field].trim()
      let isCorrect = false
      let errorInfo = null

      if (field === 'supplier' && userValue === '') {
        const missingError = currentPkg.commonErrors.find((e) => e.type === 'missing_supplier')
        errorInfo = missingError || { description: '供应商不能为空', hint: '请填写供应商信息' }
      } else if (userValue === correct) {
        isCorrect = true
      } else {
        const matchedError = currentPkg.commonErrors.find((e) => e.wrongValue === userValue)
        if (matchedError) {
          errorInfo = matchedError
        } else {
          errorInfo = {
            description: '填写不正确',
            hint: `正确答案是：${correct}`,
          }
        }
      }

      newChecked[field] = { isCorrect, errorInfo }
      if (!isCorrect) {
        allCorrect = false
        errors.push({ field, ...errorInfo })
      }
    })

    setCheckedFields(newChecked)
    setSubmitted(true)

    dispatch({ type: 'ADD_SCORE', payload: { level: 'inbound', isCorrect: allCorrect } })

    if (!allCorrect) {
      dispatch({
        type: 'ADD_WRONG_QUESTION',
        payload: {
          id: currentPkg.id,
          level: 'inbound',
          title: currentPkg.productName + ' 入库登记',
          errors: errors.map((e) => `${getFieldLabel(e.field)}: ${e.description}`),
          lastError: errors.map((e) => e.hint).join('；'),
        },
      })
    }

    setFeedback({
      success: allCorrect,
      message: allCorrect
        ? '🎉 太棒了！入库登记全部正确！'
        : '⚠️ 还有错误需要修正，仔细看看提示哦~',
    })
  }

  const handleNext = () => {
    dispatch({ type: 'NEXT_INBOUND' })
    setFormData({
      batchNumber: '',
      spec: '',
      expiryDate: '',
      manufacturer: implantBrands.find((b) => b.id === inboundPackages[(currentIndex + 1) % inboundPackages.length].brandId)?.name || '',
      supplier: '',
    })
    setFeedback(null)
    setCheckedFields({})
    setSubmitted(false)
    setShowHint(false)
  }

  const handleBack = () => {
    dispatch({ type: 'RESET_LEVEL' })
  }

  const renderFieldFeedback = (field) => {
    if (!checkedFields[field]) return null
    const { isCorrect, errorInfo } = checkedFields[field]
    return (
      <div className={`field-feedback ${isCorrect ? 'correct' : 'error'}`}>
        {isCorrect ? (
          <span>✅ 正确！</span>
        ) : (
          <div>
            <span>❌ {errorInfo.description}</span>
            <p className="error-hint">💡 {errorInfo.hint}</p>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="level-container inbound-level">
      <div className="level-header">
        <button className="back-btn" onClick={handleBack}>
          ← 返回关卡选择
        </button>
        <div className="level-info">
          <h2>📦 入库关 - 第 {currentIndex + 1} 题</h2>
          <span className="progress-badge">{currentIndex + 1}/{inboundPackages.length}</span>
        </div>
        <button className="hint-btn" onClick={() => setShowHint(!showHint)}>
          {showHint ? '隐藏提示' : '💡 提示'}
        </button>
      </div>

      {showHint && (
        <div className="hint-banner">
          <p>📝 小贴士：批号一般带有字母前缀+数字组合，规格是直径×长度格式，有效期比生产日期晚5年左右</p>
        </div>
      )}

      <div className="inbound-content">
        <div className="package-display">
          <h3>🏷️ 产品包装标签</h3>
          <div className="package-box">
            <div className="package-header">
              <div className="brand-tag">{brand?.name} ({brand?.country})</div>
              <div className="product-name">{currentPkg.productName}</div>
            </div>
            <div className="package-labels">
              {currentPkg.images.map((img, idx) => (
                <div
                  key={idx}
                  className={`label-item ${img.isBatch ? 'label-important' : ''} ${
                    img.isSpec ? 'label-spec' : ''
                  } ${img.isExpiry ? 'label-expiry' : ''}`}
                  onClick={() => {
                    if (img.isBatch) handleInputChange('batchNumber', img.value)
                    if (img.isSpec) handleInputChange('spec', img.value)
                    if (img.isExpiry) handleInputChange('expiryDate', img.value)
                  }}
                >
                  <div className="label-name">{img.label}</div>
                  <div className="label-value">{img.value}</div>
                </div>
              ))}
            </div>
            <p className="package-tip">👆 点击标签可快速复制内容到表单</p>
          </div>
        </div>

        <div className="form-section">
          <h3>📋 种植体入库登记表</h3>
          <div className="form-card">
            <div className="form-field">
              <label>
                产品批号 <span className="required">*</span>
              </label>
              <input
                type="text"
                className={checkedFields.batchNumber ? (checkedFields.batchNumber.isCorrect ? 'input-correct' : 'input-error') : ''}
                placeholder="请从标签中找到批号并填写"
                value={formData.batchNumber}
                onChange={(e) => handleInputChange('batchNumber', e.target.value)}
                onBlur={() => handleBlur('batchNumber')}
              />
              {renderFieldFeedback('batchNumber')}
            </div>

            <div className="form-field">
              <label>
                规格型号 <span className="required">*</span>
              </label>
              <input
                type="text"
                className={checkedFields.spec ? (checkedFields.spec.isCorrect ? 'input-correct' : 'input-error') : ''}
                placeholder="格式：直径×长度"
                value={formData.spec}
                onChange={(e) => handleInputChange('spec', e.target.value)}
                onBlur={() => handleBlur('spec')}
              />
              {renderFieldFeedback('spec')}
            </div>

            <div className="form-field">
              <label>
                有效期至 <span className="required">*</span>
              </label>
              <input
                type="text"
                className={checkedFields.expiryDate ? (checkedFields.expiryDate.isCorrect ? 'input-correct' : 'input-error') : ''}
                placeholder="按包装上的格式填写"
                value={formData.expiryDate}
                onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                onBlur={() => handleBlur('expiryDate')}
              />
              {renderFieldFeedback('expiryDate')}
            </div>

            <div className="form-field">
              <label>
                生产厂家 <span className="required">*</span>
              </label>
              <input
                type="text"
                className={checkedFields.manufacturer ? (checkedFields.manufacturer.isCorrect ? 'input-correct' : 'input-error') : ''}
                value={formData.manufacturer}
                onChange={(e) => handleInputChange('manufacturer', e.target.value)}
                onBlur={() => handleBlur('manufacturer')}
              />
              {renderFieldFeedback('manufacturer')}
            </div>

            <div className="form-field">
              <label>
                供应商 <span className="required">*</span>
              </label>
              <input
                type="text"
                className={checkedFields.supplier ? (checkedFields.supplier.isCorrect ? 'input-correct' : 'input-error') : ''}
                placeholder="请填写国内代理商名称"
                value={formData.supplier}
                onChange={(e) => handleInputChange('supplier', e.target.value)}
                onBlur={() => handleBlur('supplier')}
              />
              {renderFieldFeedback('supplier')}
            </div>

            {!submitted ? (
              <button className="submit-btn" onClick={handleSubmit}>
                ✅ 提交入库登记
              </button>
            ) : (
              <div className="submit-actions">
                {feedback && (
                  <div className={`feedback-banner ${feedback.success ? 'success' : 'warning'}`}>
                    {feedback.message}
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
    </div>
  )
}
