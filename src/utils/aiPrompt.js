// Builds an LLM prompt using computed numbers. The LLM should NOT hallucinate values.
export function buildAIPrompt(analysis, loanInputs, evaluation) {
  // Provide structured facts and ask for a simple explanation in plain language.
  const facts = []
  facts.push(`Average monthly income: ${analysis.avgMonthlyIncome.toFixed(2)}`)
  facts.push(`Average monthly expenses: ${analysis.avgMonthlyExpenses.toFixed(2)}`)
  facts.push(`Disposable income: ${analysis.disposableIncome.toFixed(2)}`)
  facts.push(`Detected fixed monthly obligations: ${analysis.totalFixed.toFixed(2)}`)
  facts.push(`Income stability (0-100): ${analysis.incomeStabilityScore.toFixed(1)}`)
  facts.push(`Expense volatility (CV): ${analysis.expenseVolatility.toFixed(2)}`)
  facts.push(`Loan amount: ${loanInputs.amount.toFixed(2)}`)
  facts.push(`Annual interest rate: ${loanInputs.rate.toFixed(2)}%`)
  facts.push(`Tenure (months): ${loanInputs.tenure}`)
  facts.push(`Calculated EMI: ${evaluation.emi.toFixed(2)}`)
  facts.push(`Recommendation: ${evaluation.recommendation}`)
  facts.push(`Confidence score (0-100): ${evaluation.confidence.toFixed(1)}`)

  const prompt = `You are a helpful personal finance assistant. Use ONLY the facts provided below to explain in simple, non-technical language whether the loan is affordable. Do NOT invent any numbers or facts. If the recommendation is not 'Affordable', provide 3 practical suggestions to improve affordability (concrete actions a regular user can take).

Facts:
${facts.join('\n')}

Output format:
1) Short verdict sentence (1 line).
2) Two-sentence explanation referencing the numbers above.
3) If not affordable, 3 short actionable tips.
4) One-line final confidence summary.

Respond in simple language suitable for non-experts.`

  return prompt
}

export default { buildAIPrompt }
