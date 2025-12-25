import React, { useEffect, useState } from 'react'
import { analyzeTransactions } from '../../../utils/finance'

export default function AnalysisStep({ transactions, onNext, onBack }) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    const res = analyzeTransactions(transactions)
    setResult(res)
  }, [transactions])

  if (!result) return <div>Analyzing...</div>

  return (
    <div>
      <h2>2. Analysis</h2>
      <div className="grid">
        <div className="card">
          <strong>Avg Monthly Income:</strong>
          <div>₹ {result.avgMonthlyIncome.toFixed(2)}</div>
          <div className="small">Stability: {result.incomeStabilityScore.toFixed(2)}</div>
        </div>
        <div className="card">
          <strong>Avg Monthly Expenses:</strong>
          <div>₹ {result.avgMonthlyExpenses.toFixed(2)}</div>
          <div className="small">Expense volatility: {result.expenseVolatility.toFixed(2)}</div>
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <button onClick={onBack}>Back</button>
        <button style={{ marginLeft: 8 }} onClick={() => onNext(result)}>Proceed to Loan Inputs</button>
      </div>
    </div>
  )
}
