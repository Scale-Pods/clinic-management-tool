import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { appointmentConfirmationWhatsApp, appointmentConfirmationSms } from '@/lib/messageTemplates'

const DEFAULT_TENANT_ID = '395b50b9-9504-4bda-bd38-7ce5b53e7aa0'

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { date, time, patientName, patientPhone, patientEmail, serviceId, serviceName, servicePrice, serviceDuration, insuranceProvider, insurancePolicy } = body

    if (!date || !time || !patientName || !patientPhone || !serviceId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // 1. Check for conflicting appointments at same date+time
    const { data: conflicts } = await supabaseAdmin
      .from('appointments')
      .select('id, status')
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .eq('date', date)
      .eq('time', `${time}:00`)

    const activeConflicts = (conflicts || []).filter(c => c.status !== 'CANCELLED')
    if (activeConflicts.length > 0) {
      return NextResponse.json({ error: 'This time slot is already booked. Please choose another date or time.' }, { status: 409 })
    }

    // 2. Lookup existing patient by phone or create new one
    const { data: existingPatient } = await supabaseAdmin
      .from('patients')
      .select('id')
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .eq('phone', patientPhone)
      .maybeSingle()

    let resolvedPatientId: string

    if (existingPatient) {
      resolvedPatientId = existingPatient.id
    } else {
      const patientId = generateUUID()

      const { error: patErr } = await supabaseAdmin
        .from('patients')
        .insert({
          id: patientId,
          tenant_id: DEFAULT_TENANT_ID,
          name: patientName,
          phone: patientPhone,
          email: patientEmail || null,
          preferred_channel: 'VOICE',
          consents: { essential: true, marketing: true, intelligence: true },
          insurance: {
            provider: insuranceProvider || 'Uninsured',
            policyNumber: insurancePolicy || '',
            status: insuranceProvider === 'Uninsured' ? 'FAILED' : 'PENDING'
          },
          total_appointments: 1,
          total_spent: servicePrice || 0,
          average_appointment_value: servicePrice || 0,
          first_appointment_at: new Date().toISOString(),
          last_appointment_at: new Date().toISOString(),
          treatment_history: [serviceName || 'Unknown'],
          allergens: [],
          medications: []
        })

      if (patErr) {
        if (patErr.code === '23505') {
          const { data: retry } = await supabaseAdmin
            .from('patients')
            .select('id')
            .eq('tenant_id', DEFAULT_TENANT_ID)
            .eq('phone', patientPhone)
            .maybeSingle()
          if (retry) {
            resolvedPatientId = retry.id
          } else {
            throw patErr
          }
        } else {
          throw patErr
        }
      } else {
        resolvedPatientId = patientId
      }
    }

    // 3. Create appointment
    const aptId = generateUUID()
    const { error: aptErr } = await supabaseAdmin
      .from('appointments')
      .insert({
        id: aptId,
        tenant_id: DEFAULT_TENANT_ID,
        patient_id: resolvedPatientId,
        date,
        time: `${time}:00`,
        appointment_time: `${time}:00`,
        duration: serviceDuration || 60,
        status: 'PENDING',
        type: serviceId,
        provider_name: 'Dr. Arthur Mendes',
        total_amount: servicePrice || 0,
        insurance_verified: insuranceProvider !== 'Uninsured',
        notes: 'Online booking from public clinic website.'
      })

    if (aptErr) throw aptErr

    // 4. Send WhatsApp confirmation (best-effort)
    try {
      const waBody = appointmentConfirmationWhatsApp({
        patientName,
        appointmentDate: date,
        appointmentTime: time
      })
      await supabaseAdmin.from('whatsapp_messages').insert({
        tenant_id: DEFAULT_TENANT_ID,
        contact_name: patientName,
        phone_number: patientPhone,
        direction: 'outbound',
        message_body: waBody,
        status: 'sent',
        appointment_status: 'Confirmed'
      })
    } catch (waErr) {
      console.warn('Failed to send WhatsApp confirmation:', waErr)
    }

    // 5. Send SMS confirmation (best-effort)
    try {
      const smsBody = appointmentConfirmationSms({
        patientName,
        appointmentDate: date,
        appointmentTime: time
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
      console.warn('Failed to send SMS confirmation:', smsErr)
    }

    return NextResponse.json({
      success: true,
      appointmentId: aptId,
      patientId: resolvedPatientId,
      serviceName,
      date,
      time,
      doctor: 'Dr. Arthur Mendes',
      price: servicePrice
    })
  } catch (error: any) {
    console.error('Booking error:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Booking failed. Please try again.' }, { status: 500 })
  }
}