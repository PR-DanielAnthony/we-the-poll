import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import axios from 'axios'
import '../components/Login.css'

const api = axios.create({ baseURL: 'http://localhost/api' })

export default function ChangeEmail({ id, onClose }) {
    const [step, setStep] = useState(1)
    const [verificationCode, setVerificationCode] = useState('')
    const [email, setEmail] = useState('')
    const [newEmail, setNewEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data } = await api.post('/get_user.php', { id })
                setEmail(data.user.email)
            } catch (error) {
                setMessage('Error fetching email')
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [email])

    // Step 1: request code to old email
    const requestOldEmailCode = async () => {
        setLoading(true)
        setMessage('Sending code to your old email...')

        try {
            const { data } = await api.post(`/send_old_email_code.php`, { id, email })

            if (data.success) {
                setMessage('Code sent! Check your old email.')
                setStep(2)
            }
            else
                setMessage(data.error || 'Failed to send code.')
        } catch (err) {
            setMessage(err)
        } finally {
            setLoading(false)
        }
    }

    // Step 2: verify code from old email
    const verifyOldEmailCode = async () => {
        setLoading(true)
        setMessage('Verifying code...')

        try {
            const { data } = await api.post(`/verify_old_email_code.php`, { id, email, code: verificationCode })

            if (data.success) {
                setMessage('Old email verified.')
                setStep(3)
            }
            else
                setMessage(data.error || 'Invalid code.')
        } catch (err) {
            setMessage(err)
        } finally {
            setLoading(false)
        }
    }

    // Step 3: input new email + password → confirmation sent to new email
    const submitNewEmail = async () => {
        setLoading(true)
        setMessage('Submitting new email...')

        try {
            const { data } = await api.post(`/send_verification_code_to_email.php`, { oldEmail: email, newEmail, password })

            if (data.success) {
                setMessage(`Confirmation email sent to ${data.email}. Please verify there.`)
                setTimeout(onClose, 2000)
            }
            else
                setMessage(data.error || 'Invalid code.')
        } catch (err) {
            setMessage(err)
        } finally {
            setLoading(false)
        }
    }

    return <div className='overlay' onClick={onClose}>
        <motion.div
            className='panel'
            initial={{ y: -500, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -500, opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
        >
            <h2>Change Email</h2>

            {step === 1 && <>
                <p>We will send a verification code to your old email:</p>
                <p><b>{email}</b></p>
                <button onClick={requestOldEmailCode} disabled={loading}>Send Code</button>
                <button onClick={onClose}>Cancel</button>
            </>}

            {step === 2 && <>
                <label>Enter Code from Old Email</label>
                <input
                    type='text'
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                />
                <a onClick={requestOldEmailCode}>Didn't receive a code or it expired? Resend it.</a>
                <button onClick={verifyOldEmailCode} disabled={loading}>Verify Code</button>
                <button onClick={onClose}>Cancel</button>
            </>}

            {step === 3 && <>
                <label>New Email</label>
                <input
                    type='email'
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                />

                <label>Current Password</label>
                <input
                    type='password'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button onClick={submitNewEmail} disabled={loading}>Submit New Email</button>
                <button onClick={onClose}>Cancel</button>
            </>}

            <p>&nbsp;{message}</p>
        </motion.div>
    </div>
}