import React, { useState } from 'react'
import UploadStep from './steps/UploadStep'
import AnalysisStep from './steps/AnalysisStep'
import LoanStep from './steps/LoanStep'
import ResultStep from './steps/ResultStep'

export default function App() {
  const [step, setStep] = useState(0)
  const [transactions, setTransactions] = useState([])
  const [analysis, setAnalysis] = useState(null)
  const [loanInputs, setLoanInputs] = useState(null)

  return (
    <div className="app">
      <h1>Loan Affordability Checker</h1>
      {step === 0 && (
        <UploadStep
          onNext={(txs) => {
            setTransactions(txs)
            setStep(1)
          }}
        />
      )}
      {step === 1 && (
        <AnalysisStep
          transactions={transactions}
          onNext={(result) => {
            setAnalysis(result)
            setStep(2)
          }}
          onBack={() => setStep(0)}
        />
      )}
      {step === 2 && (
        <LoanStep
          analysis={analysis}
          onNext={(inputs) => {
            setLoanInputs(inputs)
            setStep(3)
          }}
          onBack={() => setStep(1)}
        />
      )}
      {step === 3 && (
        <ResultStep
          analysis={analysis}
          loanInputs={loanInputs}
          onBack={() => setStep(2)}
        />
      )}
    </div>
  )
}
