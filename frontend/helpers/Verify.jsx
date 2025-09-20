import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import '../components/Login.css'

const api = axios.create({ baseURL: 'http://localhost/api' })

export default function Verify() {
    const { token } = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        api.post('/verify_user.php', { token })
            .then(setTimeout(() => navigate('/login'), 5000))
    }, [token]);

    return <div className='overlay'>
        <motion.div
            className='panel'
            initial={{ y: -500, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
        >
            <h2>User verified!</h2>
            <p>Your account has been verified! You can now log in.<br />You will be redirected to the main page in 5 seconds...</p>
        </motion.div>
    </div>
}
