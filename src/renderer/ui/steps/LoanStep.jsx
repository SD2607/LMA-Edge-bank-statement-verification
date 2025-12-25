import React, { useState } from 'react'

export default function LoanStep({ analysis, onNext, onBack }) {
  const [amount, setAmount] = useState(500000)
  const [rate, setRate] = useState(9.0)
  const [tenure, setTenure] = useState(60)

  function handleNext() {
    onNext({ amount: Number(amount), rate: Number(rate), tenure: Number(tenure) })
  }

  return (
    <div>
      <h2>3. Loan Inputs</h2>
      <div className="grid">
        <div className="card">
          <label>Loan amount</label>
          <input value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div className="card">
          <label>Interest rate (annual %)</label>
          <input value={rate} onChange={(e) => setRate(e.target.value)} />
        </div>
        <div className="card">
          <label>Tenure (months)</label>
          <input value={tenure} onChange={(e) => setTenure(e.target.value)} />
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <button onClick={onBack}>Back</button>
        <button style={{ marginLeft: 8 }} onClick={handleNext}>Calculate</button>
      </div>
    </div>
  )
}
