import React from 'react'
import { evaluateLoan } from '../../../utils/finance'
import { buildAIPrompt } from '../../../utils/aiPrompt'

export default function ResultStep({ analysis, loanInputs, onBack }) {
  const evaluation = evaluateLoan(analysis, loanInputs)
  const prompt = buildAIPrompt(analysis, loanInputs, evaluation)

  return (
    <div>
      <h2>4. Result</h2>
      <div className="card">
        <div><strong>Recommendation:</strong> {evaluation.recommendation}</div>
        <div><strong>EMI:</strong> ₹ {evaluation.emi.toFixed(2)}</div>
        <div><strong>Disposable Income:</strong> ₹ {evaluation.disposableIncome.toFixed(2)}</div>
        <div className="small">Confidence: {evaluation.confidence.toFixed(2)}</div>
        {evaluation.warnings && evaluation.warnings.length > 0 && (
          <div className="danger">Warnings: {evaluation.warnings.join('; ')}</div>
        )}
      </div>

      <div style={{ marginTop: 12 }}>
        <h3>AI Explanation (prompt sent to LLM)</h3>
        <div className="card small">{prompt}</div>
      </div>

      <div style={{ marginTop: 12 }}>
        <button onClick={onBack}>Back</button>
      </div>
    </div>
  )
}
