export function appointmentConfirmationWhatsApp({
  patientName,
  appointmentDate,
  appointmentTime,
}: {
  patientName: string
  appointmentDate: string
  appointmentTime: string
}) {
  return `Hello ${patientName} 👋

Your appointment has been successfully confirmed! ✅

📅 *Date:* ${appointmentDate}
⏰ *Time:* ${appointmentTime}
🏥 *Clinic:* Guileo Medical Center
📍 *Location:* 42-15 Broadway, Astoria, Queens, NY 11103

We look forward to seeing you. Please reply to this message if you have any questions or need to reschedule!`
}

export function appointmentConfirmationSms({
  patientName,
  appointmentDate,
  appointmentTime,
}: {
  patientName: string
  appointmentDate: string
  appointmentTime: string
}) {
  return `Hello ${patientName},

Your appointment has been successfully confirmed!

Date: ${appointmentDate}
Time: ${appointmentTime}
Clinic: Guileo Medical Center
Location: 42-15 Broadway, Astoria, Queens, NY 11103

We look forward to seeing you. Please reply if you have any questions or need to reschedule.`
}

export function appointmentReminderWhatsApp({
  patientName,
  appointmentDate,
  appointmentTime,
}: {
  patientName: string
  appointmentDate: string
  appointmentTime: string
}) {
  return `Hi ${patientName} 👋

This is a friendly reminder about your upcoming appointment:

📅 *Date:* ${appointmentDate}
⏰ *Time:* ${appointmentTime}
🏥 *Clinic:* Guileo Medical Center
📍 *Location:* 42-15 Broadway, Astoria, Queens, NY 11103

Please arrive 15 minutes early. Reply to this message if you need to reschedule or have any questions!`
}

export function appointmentReminderSms({
  patientName,
  appointmentDate,
  appointmentTime,
}: {
  patientName: string
  appointmentDate: string
  appointmentTime: string
}) {
  return `Hi ${patientName},

Reminder: You have an appointment on ${appointmentDate} at ${appointmentTime}.

Clinic: Guileo Medical Center
Location: 42-15 Broadway, Astoria, Queens, NY 11103

Please arrive 15 minutes early. Reply if you need to reschedule.`
}
