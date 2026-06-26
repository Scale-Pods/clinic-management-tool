import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

const DEFAULT_TENANT_ID = '395b50b9-9504-4bda-bd38-7ce5b53e7aa0'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('patients')
      .select('*')
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json(data || [])
  } catch (error: any) {
    console.error('Error fetching patients:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Map fields from incoming body to DB schema columns
    const dbFields: Record<string, any> = {
      tenant_id: DEFAULT_TENANT_ID,
      name: body.name,
      phone: body.phone,
      email: body.email || null,
      preferred_channel: body.preferred_channel || body.preferredChannel || 'VOICE',
      consents: body.consents || { essential: true, marketing: true, intelligence: true },
      insurance: body.insurance || { status: 'PENDING', provider: 'Uninsured', policyNumber: '' },
      churn_risk: body.churn_risk || body.churnRisk || 'LOW',
      rfm_segment: body.rfm_segment || body.rfmSegment === 'AT_RISK' ? 'INACTIVE' : (body.rfmSegment || 'NEW'),
      treatment_history: body.treatment_history || body.treatmentHistory || [],
      allergens: body.allergens || body.allergens || [],
      medications: body.medications || body.medications || []
    }

    // Only set numeric/date fields if provided
    if (body.total_appointments !== undefined) dbFields.total_appointments = body.total_appointments
    if (body.total_spent !== undefined) dbFields.total_spent = body.total_spent
    if (body.average_appointment_value !== undefined) dbFields.average_appointment_value = body.average_appointment_value
    if (body.last_appointment_at) dbFields.last_appointment_at = body.last_appointment_at
    if (body.first_appointment_at) dbFields.first_appointment_at = body.first_appointment_at

    const { data, error } = await supabaseAdmin
      .from('patients')
      .insert(dbFields)
      .select()
      .single()

    if (error) {
      if (error.code === '23505' && dbFields.phone) {
        // Duplicate phone - return existing patient with _conflict flag
        const { data: existing } = await supabaseAdmin
          .from('patients')
          .select('*')
          .eq('tenant_id', DEFAULT_TENANT_ID)
          .eq('phone', dbFields.phone)
          .maybeSingle()
        if (existing) {
          return NextResponse.json({ ...existing, _conflict: true })
        }
      }
      throw error
    }
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error creating patient:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}