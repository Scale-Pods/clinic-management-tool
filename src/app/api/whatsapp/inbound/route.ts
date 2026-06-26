import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

const DEFAULT_TENANT_ID = '395b50b9-9504-4bda-bd38-7ce5b53e7aa0'

export async function GET() {
  try {
    const { count, error } = await supabaseAdmin
      .from('whatsapp_inbound')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .eq('is_read', false)

    if (error) throw error
    return NextResponse.json({ count: count || 0 })
  } catch (error: any) {
    console.error('Error fetching WhatsApp inbound count:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data, error } = await supabaseAdmin
      .from('whatsapp_inbound')
      .insert({ tenant_id: DEFAULT_TENANT_ID, ...body })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error inserting WhatsApp inbound:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}