import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

const DEFAULT_TENANT_ID = '395b50b9-9504-4bda-bd38-7ce5b53e7aa0'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('sms_config')
      .select('*')
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .maybeSingle()

    if (error) throw error
    return NextResponse.json(data || null)
  } catch (error: any) {
    console.error('Error fetching SMS config:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { data, error } = await supabaseAdmin
      .from('sms_config')
      .upsert({ tenant_id: DEFAULT_TENANT_ID, ...body, updated_at: new Date().toISOString() }, { onConflict: 'tenant_id' })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error saving SMS config:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}