import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import './Poll.css'

const api = axios.create({ baseURL: 'http://localhost/api' })

const motionSettings = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.3, ease: 'easeOut' },
}

function PollBlock({ className, children, offset = 100, onClick }) {
    return <motion.div
        className={className}
        initial={{ x: offset, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: offset, opacity: 0 }}
        transition={motionSettings.transition}
        onClick={onClick}
    >
        {children}
    </motion.div>
}

export default function Poll() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [poll, setPoll] = useState(null)
    const [hasVoted, setHasVoted] = useState(false)
    const [hasPredicted, setHasPredicted] = useState(false)
    const [message, setMessage] = useState('')

    const [prediction, setPrediction] = useState(null)
    const [results, setResults] = useState(null)
    const [loading, setLoading] = useState(true)

    const user = JSON.parse(sessionStorage.getItem('user'))
    const loggedIn = sessionStorage.getItem('loggedIn') ?? false
    const pollEnded = new Date() >= new Date(poll?.end_date)

    useEffect(() => {
        if (!loggedIn)
            navigate('/login')

        const fetchData = async () => {
            try {
                const [pollRes, voteRes, resultsRes] = await Promise.all([
                    api.post('/get_poll.php', { id }),
                    api.post('/check_vote_prediction.php', { poll_id: id, user_id: user.id }),
                    api.post('/get_results.php', { id })
                ])

                setPoll(pollRes.data)
                setHasVoted(voteRes.data.hasVoted)
                setHasPredicted(voteRes.data.hasPredicted)
                setPrediction(voteRes.data.prediction)
                setResults(resultsRes.data)
            } catch (error) {
                setMessage(`Error fetching poll data: ${error}`)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const submitResponse = async (option, type) => {
        try {
            const response = await api.post('/submit_response.php', {
                poll_id: id,
                option_id: option,
                user_id: user.id,
                type: type // 'vote' or 'prediction'
            })

            const data = response.data

            if (!data.success)
                setMessage(data.error)
            else
                switch (type) {
                    case 'vote':
                        setHasVoted(true)
                        break;
                    case 'prediction':
                        setHasPredicted(true)
                        break;
                    default:
                        setMessage(`Action is of type ${type}. Only vote and prediction are valid submission types.`)
                        break;
                }
        } catch (error) {
            setMessage(`Error submitting ${type}: ${err}`);
        }
    }

    if (loading)
        return <p>Loading...</p>

    if (!poll)
        return <p>{message}</p>

    return <div className='poll-container'>
        <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            transition={motionSettings.transition}
        >
            <h1>{poll.question}</h1>
        </motion.header>

        <div className={`poll-options ${!pollEnded && !hasVoted || !hasPredicted ? "can-hover" : ""}`}>
            <PollBlock className='poll-option left' offset={-100} onClick={() => {
                if (!pollEnded && !hasVoted)
                    submitResponse(poll.option1_id, "vote");
                else if (!pollEnded && hasVoted)
                    submitResponse(poll.option1_id, "prediction");
            }
            }
            >
                <div className='poll-label'>{poll.option1}</div>
            </PollBlock>

            <PollBlock className='poll-option right' offset={100} onClick={() => {
                if (!pollEnded && !hasVoted)
                    submitResponse(poll.option2_id, "vote");
                else if (!pollEnded && hasVoted)
                    submitResponse(poll.option2_id, "prediction");
            }
            }>
                <div className='poll-label'>{poll.option2}</div>
            </PollBlock>
        </div>

        {!pollEnded ? <>
            {!hasVoted ? <p>Select an option.</p> : !hasPredicted ? <p>You've already voted. Now, predict the outcome!</p>
                : <p>You've voted and predicted. Please wait for the results.</p>}
        </> : results ? <>
            <span>Results:</span>

            <div className='poll-options'>
                <PollBlock className='votes' offset={-100}>
                    {(() => {
                        const count = results?.options?.[poll.option1_id]?.count ?? 0;
                        return `${count} ${count === 1 ? "vote" : "votes"}`;
                    })()}
                </PollBlock>
                <PollBlock className='votes' offset={100}>
                    {(() => {
                        const count = results?.options?.[poll.option2_id]?.count ?? 0;
                        return `${count} ${count === 1 ? "vote" : "votes"}`;
                    })()}
                </PollBlock>
            </div>

            <div className='poll-options'>
                <PollBlock className='per left' offset={-100}>
                    <div className='percentage'>
                        {results?.options?.[poll.option1_id]?.percent ?? 0}%
                    </div>
                </PollBlock>
                <PollBlock className='per right' offset={100}>
                    <div className='percentage'>
                        {results?.options?.[poll.option2_id]?.percent ?? 0}%
                    </div>
                </PollBlock>
            </div>

            <div className='pie'>
                <div
                    className='slice'
                    style={{
                        background: `conic-gradient(
            #ff80df 0deg ${(results?.options?.[poll.option1_id]?.percent ?? 0) / 100 * 360}deg,
            #6ddf97 ${(results?.options?.[poll.option2_id]?.percent ?? 0) / 100 * 360}deg 360deg
        )`,
                        transform: `scaleX(-1)`,
                    }}
                />
                <div className='pie-center'>
                    Winner: {results.winner.text}
                </div>
            </div>

            {hasPredicted && <p className='prediction'>
                Your prediction:{' '}
                {prediction === poll.option1_id ? poll.option1 : poll.option2}
            </p>}
        </> : <p>Loading results...</p>}
        <button className='round-button' onClick={() => navigate('/')}>Go Back</button>
    </div>
}