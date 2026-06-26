import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { appointmentReminderWhatsApp, appointmentReminderSms } from '@/lib/messageTemplates'

const DEFAULT_TENANT_ID = '395b50b9-9504-4bda-bd38-7ce5b53e7aa0'

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    // Fetch appointment details
    const { data: apt, error: aptErr } = await supabaseAdmin
      .from('appointments')
      .select('*, patients!inner(name, phone)')
      .eq('id', id)
      .single()

    if (aptErr || !apt) {
      throw aptErr || new Error('Appointment not found')
    }

    const patientName = (apt as any).patients?.name || 'Patient'
    const patientPhone = (apt as any).patients?.phone || ''
    const appointmentDate = apt.date
    const appointmentTime = apt.time?.substring(0, 5) || ''

    // Send WhatsApp reminder (best-effort)
    try {
      const waBody = appointmentReminderWhatsApp({
        patientName,
        appointmentDate,
        appointmentTime
      })
      await supabaseAdmin.from('whatsapp_messages').insert({
        tenant_id: DEFAULT_TENANT_ID,
        contact_name: patientName,
        phone_number: patientPhone,
        direction: 'outbound',
        message_body: waBody,
        status: 'sent',
        appointment_status: 'Reminder'
      })
    } catch (waErr) {
      console.warn('Failed to send WhatsApp reminder:', waErr)
    }

    // Send SMS reminder (best-effort)
    try {
      const smsBody = appointmentReminderSms({
        patientName,
        appointmentDate,
        appointmentTime
      })
      await supabaseAdmin.from('sms_messages').insert({
        tenant_id: DEFAULT_TENANT_ID,
        contact_name: patientName,
        phone_number: patientPhone,
        direction: 'outbound',
        message_body: smsBody,
        status: 'queued'
      })
    } catch (smsErr) {
      console.warn('Failed to send SMS reminder:', smsErr)
    }

    // Log the reminder trigger
    const { error } = await supabaseAdmin
      .from('hipaa_audit_logs')
      .insert({
        tenant_id: DEFAULT_TENANT_ID,
        event_name: 'TRIGGER_PATIENT_REMINDER',
        message: `Reminder sent to ${patientName} (${patientPhone}) for appointment ID: ${id}`,
        performed_by: 'Staff UI Client'
      })

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error triggering reminder:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Internal Server Error' }, { status: 500 })
  }
}