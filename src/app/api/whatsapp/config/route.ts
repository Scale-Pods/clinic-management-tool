import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

const DEFAULT_TENANT_ID = '395b50b9-9504-4bda-bd38-7ce5b53e7aa0'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('whatsapp_config')
      .select('*')
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .single()

    if (error && error.code !== 'PGRST116') throw error
    return NextResponse.json(data || null)
  } catch (error: any) {
    console.error('Error fetching WhatsApp config:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { data: existing } = await supabaseAdmin
      .from('whatsapp_config')
      .select('id')
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .maybeSingle()

    let result
    if (existing) {
      result = await supabaseAdmin
        .from('whatsapp_config')
        .update({ ...body, tenant_id: DEFAULT_TENANT_ID, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select()
        .single()
    } else {
      result = await supabaseAdmin
        .from('whatsapp_config')
        .insert({ ...body, tenant_id: DEFAULT_TENANT_ID })
        .select()
        .single()
    }

    if (result.error) throw result.error
    return NextResponse.json(result.data)
  } catch (error: any) {
    console.error('Error saving WhatsApp config:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}