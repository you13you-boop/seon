import { NextRequest, NextResponse } from 'next/server'
import { generateHwpx } from '@/lib/hwpx'
import type { Project, WeeklyConfig } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const { projects, config } = (await req.json()) as {
      projects: Project[]
      config: WeeklyConfig | null
    }

    const { buffer, filename } = await generateHwpx(projects, config)

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    })
  } catch (err) {
    console.error('HWPX export error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
