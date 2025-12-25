import React, { useRef } from 'react'
import { parseCSVFile } from '../../../utils/csvParser'

export default function UploadStep({ onNext }) {
  const fileRef = useRef()

  async function handleUpload() {
    const f = fileRef.current.files[0]
    if (!f) return
    const rows = await parseCSVFile(f)
    onNext(rows)
  }

  return (
    <div>
      <h2>1. Upload CSV Bank Statement</h2>
      <p className="small">Supported columns: date, description, debit, credit, amount, balance — common bank exports.</p>
      <input ref={fileRef} className="file-input" type="file" accept=".csv,text/csv" />
      <div style={{ marginTop: 12 }}>
        <button onClick={handleUpload}>Parse and Analyze</button>
      </div>
    </div>
  )
}
