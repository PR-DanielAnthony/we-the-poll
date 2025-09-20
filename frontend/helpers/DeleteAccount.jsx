import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import '../components/Login.css'

const api = axios.create({ baseURL: 'http://localhost/api' })

export default function DeleteAccount({ id, onClose }) {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const handleDelete = async () => {
        setLoading(true)

        if (!username || !email || !password) {
            setMessage('Please fill out all fields.')
            setLoading(false)
            return
        }

        try {
            const { data } = await api.post(`/delete_user.php`, { id, email, username, password })

            if (data.success) {
                setMessage('Account deleted successfully.')
                setTimeout(() => {
                    sessionStorage.clear()
                    navigate('/login')
                }, 500)
            }
            else
                setMessage(data.error || 'Failed to delete account.')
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
            <h2>Delete Account</h2>
            <p className='warning'>This action cannot be undone.</p>

            <div >
                <label>Username</label>
                <input
                    className='input'
                    type='text'
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                />
            </div>

            <div >
                <label>Email</label>
                <input
                    className='input'
                    type='email'
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                />
            </div>

            <div >
                <label>Password</label>
                <input
                    className='input'
                    type='password'
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                />
            </div>

            <div>
                <button className='delete-button' onClick={handleDelete} disabled={loading}>
                    {loading ? 'Deleting...' : 'Confirm Delete'}
                </button>
                <button onClick={onClose}>
                    Cancel
                </button>
            </div>

            <p>&nbsp;{message}</p>
        </motion.div>
    </div>
}