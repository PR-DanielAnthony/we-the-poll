import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import './Login.css'

const api = axios.create({ baseURL: 'http://localhost/api' })

export default function Login() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')

    const loggedIn = sessionStorage.getItem('loggedIn') ?? false

    useEffect(() => {
        if (loggedIn)
            navigate('/')
    }, [])

    const login = async () => {
        setMessage('Signing in...')

        try {
            const { data } = await api.post('/login.php', { email, password })

            if (data.success) {
                sessionStorage.setItem('user', JSON.stringify(data))
                sessionStorage.setItem('loggedIn', true)
                setMessage('Signed in!')
                navigate('/')
            }
            else
                setMessage(data.error)
        } catch (error) {
            setMessage(`Error: ${error.message}`)
        }
    }

    const rememberPassword = async () => {
        setMessage('Requesting password change...')

        try {
            const { data } = await api.post('/request_password_change.php', { email })

            if (data.success)
                setMessage('Password reset link sent. Check your email.')
            else
                setMessage(data.error)
        } catch (error) {
            setMessage(`Error: ${error.message}`)
        }
    }

    return <div className='overlay'>
        <motion.div
            className='panel'
            initial={{ x: 500, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            <h2>Welcome to We the Poll!</h2>

            <div>
                <label>Email</label>
                <input
                    type='email'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            <div>
                <label>Password</label>
                <input
                    type='password'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <a onClick={rememberPassword}>Forgot your password?</a>
            </div>

            <div>
                <button onClick={login}>Sign In</button>
                <p>&nbsp;{message}</p>
                <p>Need an account? <a onClick={() => navigate('/register')}>Register</a></p>
            </div>
        </motion.div>
    </div>
}