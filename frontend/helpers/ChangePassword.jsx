import { useState } from 'react'
import { motion } from 'framer-motion'
import axios from 'axios'
import '../components/Login.css'

const api = axios.create({ baseURL: 'http://localhost/api' })

export default function ChangePassword({ id, onClose }) {
    const [oldPassword, setOldPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const changePassword = async () => {
        setLoading(true)
        setMessage('Changing password...')

        try {
            const { data } = await api.post('/change_password.php', { id, oldPassword, newPassword, confirmPassword })

            if (data.success) {
                setMessage('Password changed!')
                setTimeout(onClose, 1000)
            } else
                setMessage(data.error || 'Error changing password.')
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
            <h2>Change Password</h2>

            <label>Old Password</label>
            <input
                type={showPassword ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
            />

            <label>New Password</label>
            <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
            />

            <label>Confirm Password</label>
            <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <button onClick={() => setShowPassword((prev) => !prev)}>
                {showPassword ? 'Hide' : 'Show'}
            </button>

            <button onClick={changePassword} disabled={loading} >Change Password</button>
            <button onClick={onClose}>Cancel</button>
            <p>&nbsp;{message}</p>
        </motion.div>
    </div>
}