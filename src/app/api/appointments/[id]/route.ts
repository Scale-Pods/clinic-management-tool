import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

const DEFAULT_TENANT_ID = '395b50b9-9504-4bda-bd38-7ce5b53e7aa0'

async function updatePatientStats(patientId: string) {
  try {
    const { data: patientStats } = await supabaseAdmin
      .from('appointments')
      .select('total_amount')
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .eq('patient_id', patientId)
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
        last_appointment_at: new Date().toISOString()
      })
      .eq('id', patientId)
      .eq('tenant_id', DEFAULT_TENANT_ID)
  } catch (err) {
    console.warn('Failed to update patient stats:', err)
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()

    const { data, error } = await supabaseAdmin
      .from('appointments')
      .update(body)
      .eq('id', id)
      .select('*, patients(name, phone)')
      .single()

    if (error) throw error

    // Recalculate patient stats when status changes
    if (body.status && data) {
      await updatePatientStats(data.patient_id)
    }

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error updating appointment:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    // Get patient_id before deleting
    const { data: apt } = await supabaseAdmin
      .from('appointments')
      .select('patient_id')
      .eq('id', id)
      .single()

    const { error } = await supabaseAdmin
      .from('appointments')
      .delete()
      .eq('id', id)

    if (error) throw error

    // Recalculate patient stats after deletion
    if (apt) {
      await updatePatientStats(apt.patient_id)
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting appointment:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}