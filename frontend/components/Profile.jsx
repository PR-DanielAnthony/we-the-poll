import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import axios from 'axios'
import blank from '../assets/blank.png'
import './Profile.css'
import ChangePassword from '../helpers/ChangePassword.jsx'
import ChangeEmail from '../helpers/ChangeEmail.jsx'
import DeleteAccount from '../helpers/DeleteAccount.jsx'

const api = axios.create({ baseURL: 'http://localhost/api' })

const leftBoxVariants = {
    hidden: { x: -100, opacity: 0 },
    visible: { x: 0, opacity: 1 },
    exit: { x: -100, opacity: 0 }
}

const rightBoxVariants = {
    hidden: { x: 100, opacity: 0 },
    visible: { x: 0, opacity: 1 },
    exit: { x: 100, opacity: 0 }
}

export default function Profile() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [userData, setUserData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')

    const [voteCount, setVoteCount] = useState(0)
    const [predictionRecord, setPredictionRecord] = useState(null)

    const [question, setQuestion] = useState('')
    const [option1, setOption1] = useState('')
    const [option2, setOption2] = useState('')

    const [username, setUsername] = useState('')
    const [gender, setGender] = useState('prefer_not_to_say')
    const [birthday, setBirthday] = useState('')
    const [country, setCountry] = useState('')
    const [language, setLanguage] = useState('')

    const [showChangePassword, setShowChangePassword] = useState(false)
    const [showChangeEmail, setShowChangeEmail] = useState(false)
    const [showDeleteAccount, setShowDeleteAccount] = useState(false)

    const user = JSON.parse(sessionStorage.getItem('user'))
    const loggedIn = sessionStorage.getItem('loggedIn') ?? false
    const isOwnProfile = user && String(user.id) === String(id)

    useEffect(() => {
        if (!loggedIn)
            navigate('/login')

        const fetchData = async () => {
            try {
                const [userRes, predRes] = await Promise.all([
                    api.post('/get_user.php', { id }),
                    api.post('/get_prediction_wins.php', { id })
                ])

                setUserData(userRes.data.user)
                setVoteCount(userRes.data.votes)
                setPredictionRecord(predRes.data)
            } catch (error) {
                setMessage(`Error fetching poll data: ${error}`);
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    useEffect(() => {
        if (userData) {
            setUsername(userData.username || '')
            setGender(userData.gender || 'other')
            setBirthday(userData.birthday || '')
            setCountry(userData.country || '')
            setLanguage(userData.language || '')
        }
    }, [userData])

    const handleFileUpload = async (e) => {
        const file = e.target.files[0]

        if (!file)
            return

        const formData = new FormData()
        formData.append('profile_picture', file)
        formData.append('id', id)

        try {
            const { data } = await api.post('/upload_profile_picture.php', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            if (data.success)
                setUserData(prev => ({ ...prev, profile_picture: data.path }))
            else
                setMessage(data.error || 'Failed to upload profile picture.')
        } catch (err) {
            setMessage(`Upload error: ${err}`)
        }
    }

    const handleSave = async () => {
        if (!isOwnProfile)
            return

        setSaving(true)
        setMessage('')

        try {
            const { data } = await api.post('/update_user.php', {
                id,
                username,
                gender,
                birthday,
                country,
                language
            })

            setMessage(data.success ? 'Profile updated successfully.' : data.error || 'Failed to update profile.')
        } catch (err) {
            setMessage('Error saving profile.')
        } finally {
            setSaving(false)
        }
    }

    const submitQuestion = async () => {
        if (!isOwnProfile)
            return

        try {
            const { data } = await api.post('/submit_question.php', {
                id,
                question,
                option_1: option1,
                option_2: option2
            })

            if (data.success)
                setMessage('Question successfully sent. Please wait 24 hours before submitting another question.')
            else
                setMessage(data.error)
        } catch (err) {
            setMessage('Error submitting question')
        }
    }

    if (loading)
        return <p>Loading...</p>

    if (!userData)
        return <p>No user data available</p>

    if (!predictionRecord)
        return <p>No prediction records found</p>

    return <>
        <div className='container'>
            <motion.div
                className='box'
                variants={leftBoxVariants}
                initial='hidden'
                animate='visible'
                exit='exit'
                transition={{ duration: 0.5, ease: 'easeOut' }}
            >
                <h1 className='box-header'>Voting Data</h1>
                <div className='box-content'>
                    <div className='label'>Vote Count</div>
                    <div className='value'>{voteCount}</div>
                </div>

                <div className='box-content'>
                    <div className='label'>Prediction Record</div>
                    <div>
                        Wins: <span className='highlight'>{predictionRecord.wins}</span> &nbsp;
                        Losses: <span className='highlight'>{predictionRecord.total - predictionRecord.wins}</span>
                    </div>
                </div>

                <div className='box-content'>
                    <div className='label'>Prediction Accuracy</div>
                    <div className='value'>
                        {predictionRecord.total > 0
                            ? `${((100 * predictionRecord.wins) / predictionRecord.total).toFixed(1)}%`
                            : 'N/A'}
                    </div>
                </div>

                {isOwnProfile ? <>
                    <div className='box-content'>
                        <div className='label'>Question</div>
                        <input
                            className='input'
                            rows='1'
                            maxLength={70}
                            placeholder='Your question (max. 70 characters)'
                            value={question}
                            onChange={e => setQuestion(e.target.value)}
                        />
                    </div>

                    <div className='footer'>
                        <div className='box-content'>
                            <div className='label'>Answer 1</div>
                            <input
                                className='input'
                                type='text'
                                maxLength={20}
                                placeholder='Answer 1 (max. 20 characters)'
                                value={option1}
                                onChange={e => setOption1(e.target.value)}
                            />
                        </div>
                        <div className='box-content'>
                            <div className='label'>Answer 2</div>
                            <input
                                className='input'
                                type='text'
                                maxLength={20}
                                placeholder='Answer 2 (max. 20 characters)'
                                value={option2}
                                onChange={e => setOption2(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className='box-content settings-row'>
                        <button className='nav-button' onClick={submitQuestion}>Submit Question</button>
                        <button className='nav-button' onClick={() => navigate('/')}>Back to Main Menu</button>
                    </div>
                </> : <div className='box-content settings-row'>
                    <button className='nav-button' onClick={() => navigate('/')}>Back to Main Menu</button>
                </div>}
            </motion.div>

            <motion.div
                className='box'
                variants={rightBoxVariants}
                initial='hidden'
                animate='visible'
                exit='exit'
                transition={{ duration: 0.5, ease: 'easeOut' }}
            >
                <h1 className='box-header'>Account Settings</h1>
                <div className='scrollable-content'>
                    <div className='box-content'>
                        <div className='label'>Profile Picture</div>
                        <div className='profile-pic-section vertical'>
                            <img
                                className='profile-pic'
                                src={userData?.profile_picture
                                    ? `http://localhost/api/${userData.profile_picture}`
                                    : blank}
                                alt='profile'
                            />
                            {isOwnProfile && (
                                <label className='custom-file-upload'>
                                    <input
                                        type='file'
                                        accept='image/*'
                                        className='file-input'
                                        onChange={handleFileUpload}
                                    />
                                    Upload Image
                                </label>
                            )}
                        </div>
                    </div>

                    <div className='box-content'>
                        <div className='label'>Username (max. 15 characters)</div>
                        <input
                            className='input'
                            type='text'
                            maxLength={15}
                            placeholder='Enter new username'
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            disabled={!isOwnProfile}
                        />
                    </div>

                    <div className='box-content settings-row'>
                        <div className='input-group'>
                            <div className='label'>Gender</div>
                            <select
                                className='input'
                                value={gender}
                                onChange={e => setGender(e.target.value)}
                                disabled={!isOwnProfile}
                            >
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="prefer_not_to_say">Prefer not to say</option>
                            </select>
                        </div>
                        <div className='input-group'>
                            <div className='label'>Birthday</div>
                            <input
                                className='input'
                                type='date'
                                value={birthday}
                                onChange={e => setBirthday(e.target.value)}
                                disabled={!isOwnProfile}
                            />
                        </div>
                    </div>

                    <div className='box-content settings-row'>
                        <div className='input-group'>
                            <div className='label'>Country</div>
                            <select
                                className='input'
                                value={country}
                                onChange={e => setCountry(e.target.value)}
                                disabled={!isOwnProfile}
                            >
                                <option>N/A</option>
                                <option>USA</option>
                                <option>Canada</option>
                                <option>UK</option>
                            </select>
                        </div>
                        <div className='input-group'>
                            <div className='label'>Language</div>
                            <select
                                className='input'
                                value={language}
                                onChange={e => setLanguage(e.target.value)}
                                disabled={!isOwnProfile}
                            >
                                <option>Choose language</option>
                                <option>English</option>
                                <option>Spanish</option>
                                <option>French</option>
                            </select>
                        </div>
                    </div>

                    {isOwnProfile && <>
                        <div className='box-content settings-row'>
                            <button className='nav-button' onClick={() => setShowChangeEmail(true)}>Change Email</button>
                            <button className='nav-button' onClick={() => setShowChangePassword(true)}>Change Password</button>
                        </div>

                        <div className='box-content settings-row'>
                            <button className='nav-button' onClick={handleSave}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button className='delete-button' onClick={() => setShowDeleteAccount(true)}>Delete Account</button>
                        </div>
                    </>}
                </div>
            </motion.div>

            <p>{message}</p>
        </div>

        <AnimatePresence>
            {showChangePassword && <ChangePassword id={id} onClose={() => setShowChangePassword(false)} />}

            {showChangeEmail && <ChangeEmail id={id} onClose={() => setShowChangeEmail(false)} />}

            {showDeleteAccount && <DeleteAccount id={id} onClose={() => setShowDeleteAccount(false)} />}
        </AnimatePresence>
    </>
}