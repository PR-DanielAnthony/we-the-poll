import { useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import '../components/Login.css'

const api = axios.create({ baseURL: 'http://localhost/api' })

export default function VerifyEmail() {
    const { token } = useParams();
    const [searchParams] = useSearchParams();
    const email = searchParams.get('email');
    const navigate = useNavigate();

    useEffect(() => {
        if (!token || !email)
            return <p>Invalid verification link.</p>

        api.post('/verify_email.php', { token, email })
            .then(setTimeout(() => navigate('/login'), 5000))
    }, [token, email, navigate]);

    return <div className='overlay'>
        <motion.div
            className='panel'
            initial={{ y: -500, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
        >
            <h2>Email verified!</h2>
            <p>Your email has been updated successfully!<br />You will be redirected to the main page in 5 seconds...</p>
        </motion.div>
    </div>
}
