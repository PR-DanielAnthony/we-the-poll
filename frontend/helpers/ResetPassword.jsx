import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import '../components/Login.css'

const api = axios.create({ baseURL: 'http://localhost/api' })

export default function ResetPassword() {
    const { token } = useParams()
    const navigate = useNavigate()
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const handleReset = () => {
        setLoading(true)
        api.post('/reset_password.php', { token, password })
            .then((res) => {
                if (res.data.success)
                    setMessage(res.data.message)
                else {
                    setMessage(res.data.error || 'Failed to reset link')
                    setLoading(false)
                }

                setTimeout(() => navigate('/login'), 5000)
            })
            .catch((error) => {
                setLoading(false)
                setMessage(error.message)
            })
    }

    return <div className='overlay'>
        <motion.div
            className='panel'
            initial={{ y: -500, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
        >
            <h2>Reset Password</h2>
            <input
                type="password"
                placeholder="New Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            <input
                type="password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button onClick={handleReset} disabled={loading}>Submit</button>
            <p>{message}<br />You will be redirected to the main page in 5 seconds...</p>
        </motion.div>
    </div>
}
