const RESEND_ENDPOINT = 'https://api.resend.com/emails'

const resendKey = () => process.env.RESEND_API_KEY || ''
const fromAddress = () => process.env.EMAIL_FROM || 'no-reply@furqankhan.dev'
const replyTo = () => process.env.EMAIL_REPLY_TO || undefined

export const isMailConfigured = () => Boolean(resendKey())

const sendEmail = async (to, subject, html, text) => {
    if (!resendKey()) {
        console.warn('Email is not configured. Skipping message:', subject)
        return null
    }

    const response = await fetch(RESEND_ENDPOINT, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${resendKey()}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            from: fromAddress(),
            to: [to],
            subject,
            html,
            ...(text ? { text } : {}),
            ...(replyTo() ? { reply_to: replyTo() } : {})
        })
    })

    const payload = await response.json().catch(() => null)

    if (!response.ok) {
        const message = payload?.message || `Resend returned ${response.status}`
        throw new Error(`Email delivery failed: ${message}`)
    }

    console.log('Email sent successfully:', payload?.id || 'accepted')
    return payload
}

export { sendEmail }
