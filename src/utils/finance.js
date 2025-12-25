// Financial calculation utilities: income detection, expense analysis, EMI and affordability

function monthKey(date) {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
}

function groupByMonth(txs) {
  const map = {}
  txs.forEach(t => {
    const k = monthKey(t.date)
    map[k] = map[k] || []
    map[k].push(t)
  })
  return map
}

function sum(arr) { return arr.reduce((s, v) => s + v, 0) }

export function analyzeTransactions(txs) {
  // txs: array of {date, description, amount}
  const months = groupByMonth(txs)
  const monthKeys = Object.keys(months).sort()
  // compute monthly totals
  const monthlyIncome = monthKeys.map(k => sum(months[k].filter(t => t.amount > 0).map(t => t.amount)))
  const monthlyExpenses = monthKeys.map(k => sum(months[k].filter(t => t.amount < 0).map(t => -t.amount)))

  // average last 6 months
  const last6Income = monthlyIncome.slice(-6)
  const avgMonthlyIncome = last6Income.length ? sum(last6Income) / last6Income.length : 0

  const avgMonthlyExpenses = monthlyExpenses.length ? sum(monthlyExpenses.slice(-6)) / Math.min(6, monthlyExpenses.length) : 0

  // detect recurring credits: group positive transactions by normalized description and month frequency
  const credits = txs.filter(t => t.amount > 0)
  const descMap = {}
  credits.forEach(c => {
    const key = (c.description || 'unknown').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim()
    descMap[key] = descMap[key] || []
    descMap[key].push(c)
  })

  // recurring incomes: must appear in at least 3 months with similar amounts
  const recurring = []
  for (const [desc, arr] of Object.entries(descMap)) {
    const monthsSeen = new Set(arr.map(a => monthKey(a.date)))
    if (monthsSeen.size >= 3) {
      // check amounts similarity: compute mean and CV
      const amounts = arr.map(a => a.amount)
      const mean = sum(amounts) / amounts.length
      const variance = sum(amounts.map(x => (x-mean)*(x-mean))) / amounts.length
      const std = Math.sqrt(variance)
      const cv = mean === 0 ? 0 : std / Math.abs(mean)
      if (cv < 0.2) recurring.push({ description: desc, mean, months: monthsSeen.size })
    }
  }

  // income stability score: combine proportion of income from recurring sources and variability
  const recurringIncome = recurring.reduce((s, r) => s + r.mean, 0)
  const stabilityFromRecurrence = avgMonthlyIncome ? Math.min(1, recurringIncome / avgMonthlyIncome) : 0

  // compute coefficient of variation for monthly income
  const incMean = monthlyIncome.length ? sum(monthlyIncome)/monthlyIncome.length : 0
  const incStd = incMean ? Math.sqrt(sum(monthlyIncome.map(x => (x-incMean)*(x-incMean)))/monthlyIncome.length) : 0
  const incomeCV = incMean ? incStd / incMean : 1
  const incomeStabilityScore = Math.max(0, Math.min(1, stabilityFromRecurrence * (1 - Math.min(1, incomeCV))))

  // expense volatility: CV of monthly expenses
  const expMean = monthlyExpenses.length ? sum(monthlyExpenses)/monthlyExpenses.length : 0
  const expStd = expMean ? Math.sqrt(sum(monthlyExpenses.map(x => (x-expMean)*(x-expMean)))/monthlyExpenses.length) : 0
  const expenseVolatility = expMean ? expStd / expMean : 1

  // detect fixed expenses (subscriptions/EMIs): recurring negative transactions
  const debits = txs.filter(t => t.amount < 0)
  const debitMap = {}
  debits.forEach(d => {
    const key = (d.description||'').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim()
    debitMap[key] = debitMap[key] || []
    debitMap[key].push(d)
  })
  const fixedExpenses = []
  for (const [k, arr] of Object.entries(debitMap)) {
    const monthsSeen = new Set(arr.map(a => monthKey(a.date)))
    if (monthsSeen.size >= 3) {
      const amounts = arr.map(a => -a.amount)
      const mean = sum(amounts)/amounts.length
      const variance = sum(amounts.map(x => (x-mean)*(x-mean)))/amounts.length
      const cv = mean === 0 ? 0 : Math.sqrt(variance)/Math.abs(mean)
      if (cv < 0.25) fixedExpenses.push({ description: k, mean, months: monthsSeen.size })
    }
  }

  const totalFixed = fixedExpenses.reduce((s,f) => s + f.mean, 0)

  // disposable income = avgMonthlyIncome - (avgMonthlyExpenses)
  const disposableIncome = avgMonthlyIncome - avgMonthlyExpenses

  return {
    months: monthKeys,
    avgMonthlyIncome,
    avgMonthlyExpenses,
    recurringIncomeSources: recurring,
    incomeStabilityScore: incomeStabilityScore * 100, // scale 0-100
    expenseVolatility,
    fixedExpenses,
    totalFixed,
    disposableIncome
  }
}

export function calculateEMI(principal, annualRatePercent, tenureMonths) {
  const r = annualRatePercent / 12 / 100
  if (r === 0) return principal / tenureMonths
  const emi = (principal * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1)
  return emi
}

export function evaluateLoan(analysis, loanInputs) {
  const emi = calculateEMI(loanInputs.amount, loanInputs.rate, loanInputs.tenure)
  const monthlyIncome = analysis.avgMonthlyIncome
  const disposableIncome = analysis.disposableIncome

  // Safe rule: EMI <= 35% of monthly income
  const ruleLimit = 0.35 * monthlyIncome
  let recommendation = 'Risky'
  if (emi <= 0.30 * monthlyIncome) recommendation = 'Affordable'
  else if (emi <= ruleLimit) recommendation = 'Borderline'
  else recommendation = 'Not Affordable'

  const warnings = []
  if (analysis.incomeStabilityScore < 50) warnings.push('Income appears unstable')
  if (analysis.expenseVolatility > 0.5) warnings.push('High expense volatility')
  if (analysis.disposableIncome < emi) warnings.push('EMI exceeds disposable income')

  // confidence: combine stability and inverse of expense volatility
  const stabilityFactor = Math.min(1, analysis.incomeStabilityScore/100)
  const volFactor = 1 - Math.min(1, analysis.expenseVolatility)
  let confidence = (stabilityFactor * 0.6 + volFactor * 0.4) * 100
  if (warnings.length > 0) confidence = confidence * 0.8

  return {
    emi,
    recommendation,
    disposableIncome,
    warnings,
    confidence
  }
}

export default { analyzeTransactions, calculateEMI, evaluateLoan }
