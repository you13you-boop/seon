import JSZip from 'jszip'
import { DOMParser, XMLSerializer } from '@xmldom/xmldom'
import { readFileSync } from 'fs'
import { join } from 'path'
import type { Project, WeeklyConfig } from './types'

const HP = 'http://www.hancom.co.kr/hwpml/2011/paragraph'

function byTag(parent: any, localName: string): any[] {
  const nl = parent.getElementsByTagNameNS(HP, localName)
  const out: any[] = []
  for (let i = 0; i < nl.length; i++) out.push(nl.item(i))
  return out
}

function cellByCol(row: any, col: number): any | null {
  for (const tc of byTag(row, 'tc')) {
    const addr = byTag(tc, 'cellAddr')[0]
    if (addr && parseInt(addr.getAttribute('colAddr') ?? '-1') === col) return tc
  }
  return null
}

function setCellText(tc: any, text: string): void {
  const ts = byTag(tc, 't')
  if (!ts.length) return
  ts[0].textContent = text
  for (let i = 1; i < ts.length; i++) ts[i].textContent = ''
}

function setRowAddr(row: any, addr: number): void {
  for (const a of byTag(row, 'cellAddr')) a.setAttribute('rowAddr', String(addr))
}

function fmtDate(d: string | null): string {
  if (!d) return '추후'
  const dt = new Date(d)
  return `${dt.getMonth() + 1}/${dt.getDate()}`
}

export async function generateHwpx(
  projects: Project[],
  config: WeeklyConfig | null
): Promise<{ buffer: Buffer; filename: string }> {
  const tplPath = join(process.cwd(), 'public', 'hwpx-template.hwpx')
  const zip = await JSZip.loadAsync(readFileSync(tplPath))

  const xmlStr = await zip.file('Contents/section0.xml')!.async('string')
  const doc = new DOMParser().parseFromString(xmlStr, 'text/xml')

  const tables = doc.getElementsByTagNameNS(HP, 'tbl')
  const table = tables.item(0)!

  // Collect all existing rows
  const rowNL = table.getElementsByTagNameNS(HP, 'tr')
  const allRows: any[] = []
  for (let i = 0; i < rowNL.length; i++) allRows.push(rowNL.item(i))

  // Clone template rows before removing
  const headerRow = allRows[0].cloneNode(true)
  const tplFirst = allRows[1].cloneNode(true)   // section-first row (has col0)
  const tplInner = allRows[2].cloneNode(true)   // inner row (no col0)
  const tplEmpty = allRows[4].cloneNode(true)   // empty row

  // Remove all rows
  for (const r of allRows) table.removeChild(r)
  table.appendChild(headerRow)

  const gaechal = projects.filter(p => p.section === '개찰')
  const jinhaeng = projects.filter(p => p.section === '진행중')

  let rowAddr = 1
  let num = 1

  function appendSection(list: Project[], label: string) {
    const spanCount = list.length + 1 // data rows + empty row

    for (let i = 0; i < list.length; i++) {
      const p = list[i]
      const row: any = (i === 0 ? tplFirst : tplInner).cloneNode(true)

      if (i === 0) {
        const c0 = cellByCol(row, 0)
        if (c0) {
          const spans = byTag(c0, 'cellSpan')
          if (spans.length) spans[0].setAttribute('rowSpan', String(spanCount))
          setCellText(c0, label)
        }
      }

      setRowAddr(row, rowAddr++)
      const c1 = cellByCol(row, 1); if (c1) setCellText(c1, String(num++))
      const c2 = cellByCol(row, 2); if (c2) setCellText(c2, p.name)
      const c3 = cellByCol(row, 3); if (c3) setCellText(c3, p.director ?? '')
      const c4 = cellByCol(row, 4); if (c4) setCellText(c4, fmtDate(p.submitted_at))
      const c5 = cellByCol(row, 5); if (c5) setCellText(c5, fmtDate(p.presented_at))
      const c6 = cellByCol(row, 6); if (c6) setCellText(c6, fmtDate(p.bid_opened_at))
      const c7 = cellByCol(row, 7); if (c7) setCellText(c7, p.amount != null ? String(p.amount) : '')
      const c8 = cellByCol(row, 8); if (c8) setCellText(c8, p.note ?? '')

      table.appendChild(row)
    }

    // Empty row
    const eRow: any = tplEmpty.cloneNode(true)
    setRowAddr(eRow, rowAddr++)
    table.appendChild(eRow)
  }

  appendSection(gaechal, '개찰')
  appendSection(jinhaeng, '진행중')

  // Update rowCnt: 1 header + (data+empty per section)
  table.setAttribute('rowCnt', String(1 + (gaechal.length + 1) + (jinhaeng.length + 1)))

  // Serialize
  let xml = new XMLSerializer().serializeToString(doc)
  xml = xml.replace(/^<\?xml[^?]*\?>/, '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>')
  if (!xml.startsWith('<?xml')) {
    xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>' + xml
  }

  zip.file('Contents/section0.xml', xml)

  const buffer = await zip.generateAsync({ type: 'nodebuffer' })

  const end = config ? new Date(config.week_end) : new Date()
  const filename = `주간업무(${end.getMonth() + 1}.${end.getDate()}).hwpx`

  return { buffer, filename }
}
