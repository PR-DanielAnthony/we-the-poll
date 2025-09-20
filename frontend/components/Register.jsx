import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import './Login.css'

const api = axios.create({ baseURL: 'http://localhost/api' })

export default function Register() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [birthday, setBirthday] = useState('')
    const [message, setMessage] = useState('')

    const loggedIn = sessionStorage.getItem('loggedIn') ?? false

    useEffect(() => {
        if (loggedIn)
            navigate('/')
    }, [])

    const register = async () => {
        setMessage('Signing up...')

        try {
            const { data } = await api.post('/register.php', { email, username, password, birthday })

            if (data.success)
                setMessage('Registration successful! Please check your email to verify your account.');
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
            <h2>Create an account</h2>

            <div>
                <label>Email</label>
                <input
                    type='email'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            <div>
                <label>Username</label>
                <input
                    type='text'
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />
            </div>

            <div>
                <label>Password</label>
                <input
                    type='password'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
            </div>

            <div>
                <label>Date of Birth</label>
                <input
                    type='date'
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                />
            </div>

            <div>
                <button onClick={register}>Create Account</button>
                <p>&nbsp;{message}</p>
                <a onClick={() => navigate('/login')}>Already have an account? Sign in</a>
            </div>
        </motion.div>
    </div>
}