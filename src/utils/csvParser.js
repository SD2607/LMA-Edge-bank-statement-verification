// CSV parsing and normalization utilities
// Supports common bank CSVs with columns like date, description, debit, credit, amount, balance

function parseCSV(text) {
  // Very small CSV parser: splits lines, handles quoted commas simply
  const lines = text.split(/\r?\n/).filter(Boolean)
  if (lines.length === 0) return []
  const header = lines[0].split(/,|;|\t/).map(h => h.trim().toLowerCase())
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(c => c.replace(/^"|"$/g, '').trim())
    if (cols.length === 0) continue
    const obj = {}
    for (let j = 0; j < header.length; j++) {
      obj[header[j]] = cols[j] || ''
    }
    rows.push(obj)
  }
  return rows
}

function normalizeAmount(v) {
  if (v === undefined || v === null) return 0
  const cleaned = String(v).replace(/[^0-9.-]/g, '')
  const n = parseFloat(cleaned)
  return Number.isFinite(n) ? n : 0
}

function normalizeDate(s) {
  // Try common date formats: yyyy-mm-dd, dd/mm/yyyy, dd-mm-yyyy
  if (!s) return null
  const clean = s.replace(/\./g, '-').trim()
  const parts = clean.split(/[\/\-]/)
  try {
    if (parts.length === 3) {
      if (parts[0].length === 4) return new Date(clean)
      // assume dd/mm/yyyy
      const [d, m, y] = parts
      return new Date(`${y}-${m}-${d}`)
    }
    const dt = new Date(clean)
    if (!isNaN(dt)) return dt
  } catch (e) {}
  return null
}

export async function parseCSVFile(file) {
  const text = await file.text()
  const raw = parseCSV(text)
  // normalize rows into transactions
  const txs = raw.map(r => {
    const amount = normalizeAmount(r.amount ?? r.credit ?? r.debit)
    // if debit column exists and is non-empty, treat as negative
    let amt = amount
    if ((r.debit && r.debit.trim() !== '') && !r.credit) amt = -Math.abs(amount)
    if (r.credit && r.credit.trim() !== '' && !r.debit) amt = Math.abs(amount)

    return {
      raw: r,
      date: normalizeDate(r.date || r.transaction_date || r.posting_date),
      description: (r.description || r.narration || r.details || '').trim(),
      amount: amt,
      balance: normalizeAmount(r.balance || r.running_balance)
    }
  }).filter(t => t.date && Number.isFinite(t.amount))
  // sort ascending
  txs.sort((a, b) => a.date - b.date)
  return txs
}

export default { parseCSVFile }
