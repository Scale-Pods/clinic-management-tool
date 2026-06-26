import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

const DEFAULT_TENANT_ID = '395b50b9-9504-4bda-bd38-7ce5b53e7aa0'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')

    let query = supabaseAdmin
      .from('appointments')
      .select('*, patients(name, phone)')
      .eq('tenant_id', DEFAULT_TENANT_ID)

    if (date) {
      query = query.eq('date', date)
    }

    const { data, error } = await query.order('date', { ascending: false })

    if (error) throw error
    return NextResponse.json(data || [])
  } catch (error: any) {
    console.error('Error fetching appointments:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Strip fields that don't exist in the schema
    const { patient_name, patient_phone, ...cleanBody } = body

    // Ensure required fields
    if (!cleanBody.patient_id || !cleanBody.date || (!cleanBody.time && !cleanBody.appointment_time)) {
      return NextResponse.json({ error: 'Missing required fields: patient_id, date, time' }, { status: 400 })
    }

    // Set appointment_time from time if not provided (for trigger compatibility)
    if (!cleanBody.appointment_time && cleanBody.time) {
      cleanBody.appointment_time = cleanBody.time
    }

    // Server-side conflict check: unique_provider_time constraint
    const provider = cleanBody.provider_name || 'Dr. Arthur Mendes'
    const { data: conflicts } = await supabaseAdmin
      .from('appointments')
      .select('id, status')
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .eq('provider_name', provider)
      .eq('date', cleanBody.date)
      .eq('time', cleanBody.time)

    const activeConflicts = (conflicts || []).filter(c => c.status !== 'CANCELLED')
    if (activeConflicts.length > 0) {
      return NextResponse.json({ error: `Time slot conflict: Dr. ${provider} already has an appointment at ${cleanBody.time} on ${cleanBody.date}.` }, { status: 409 })
    }

    const { data, error } = await supabaseAdmin
      .from('appointments')
      .insert({ tenant_id: DEFAULT_TENANT_ID, ...cleanBody })
      .select('*, patients(name, phone)')
      .single()

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: `Time slot already booked for Dr. ${provider} at ${cleanBody.time} on ${cleanBody.date}.` }, { status: 409 })
      }
      throw error
    }

    // Update patient stats
    try {
      const { data: patientStats } = await supabaseAdmin
        .from('appointments')
        .select('total_amount')
        .eq('tenant_id', DEFAULT_TENANT_ID)
        .eq('patient_id', cleanBody.patient_id)
        .neq('status', 'CANCELLED')

      const appointmentCount = (patientStats || []).length
      const totalSpent = (patientStats || []).reduce((sum, a) => sum + (Number(a.total_amount) || 0), 0)
      const avgValue = appointmentCount > 0 ? totalSpent / appointmentCount : 0

      await supabaseAdmin
        .from('patients')
        .update({
          total_appointments: appointmentCount,
          total_spent: totalSpent,
          average_appointment_value: avgValue,
          last_appointment_at: new Date().toISOString(),
          ...(appointmentCount === 1 ? { first_appointment_at: new Date().toISOString() } : {})
        })
        .eq('id', cleanBody.patient_id)
        .eq('tenant_id', DEFAULT_TENANT_ID)
    } catch (statsErr) {
      console.warn('Failed to update patient stats:', statsErr)
    }

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error creating appointment:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}