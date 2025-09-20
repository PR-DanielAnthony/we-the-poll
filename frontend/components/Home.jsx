import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import blank from '../assets/blank.png'
import './Home.css'
import PollPanel from '../helpers/PollPanel.jsx'

const api = axios.create({ baseURL: 'http://localhost/api' })

export default function Home() {
    const navigate = useNavigate()
    const [polls, setPolls] = useState([])
    const [message, setMessage] = useState('')

    const user = JSON.parse(sessionStorage.getItem('user'))
    const loggedIn = sessionStorage.getItem('loggedIn') ?? false

    useEffect(() => {
        if (!loggedIn)
            navigate('/login')

        api.get('/get_polls.php')
            .then((res) => setPolls(res.data))
            .catch((error) => setMessage(error.message))
    }, [])

    const logout = () => {
        sessionStorage.clear()
        navigate('/login')
    }

    return <>
        <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            <h1>We the Poll</h1>
            <button onClick={() => navigate(`/profile/${user?.id}`)}>Profile</button>
            <button onClick={logout}>Sign Out</button>
        </motion.header>

        <motion.div
            className='tabs'
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            <h2>Select a poll!</h2>
        </motion.div>

        <motion.div
            className='tab-content'
            initial={{ y: 500, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            {!polls ? <p>{message}</p> : polls.length > 0 ? polls.map(poll => <PollPanel key={poll.id} poll={poll} />) : <p>No polls available.</p>}
        </motion.div>
    </>
}