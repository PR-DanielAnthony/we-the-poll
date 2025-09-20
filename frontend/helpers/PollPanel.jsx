import { useNavigate } from 'react-router-dom'
import './PollPanel.css'

export default function PollPanel({ poll }) {
    const navigate = useNavigate()

    const startDate = new Date(poll.start_date)
    const endDate = new Date(poll.end_date)
    const now = Date.now()
    const isNew = now - startDate.getTime() <= 86_400_000
    const timeLeft = endDate.getTime() - now

    const formatTimeLeft = (ms) => {
        if (ms <= 0)
            return 'Poll closed';

        const totalSeconds = Math.floor(ms / 1000);
        const days = Math.floor(totalSeconds / 86_400);
        const hours = Math.floor((totalSeconds % 86_400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        let timeStr = '';

        if (days > 0)
            timeStr = `${days} Days`;
        else if (hours > 0)
            timeStr = `${hours} Hours ${minutes} Minutes`;
        else if (minutes > 0)
            timeStr = `${minutes} Minutes`;
        else
            timeStr = `${seconds} Seconds`;

        return `Time Remaining: ${timeStr}`;
    }

    return <div className='poll' onClick={() => navigate(`/poll/${poll.id}`)}>
        <div className='poll-status'>
            <p>{isNew ? 'New!' : ''}</p>
            <p>{formatTimeLeft(timeLeft)}</p>
        </div>
        <div className='poll-data'>
            <p>{poll.question}</p>
            <div className='answers'>
                <p>{poll.option1}</p>
                <p>{poll.option2}</p>
            </div>
        </div>
    </div>
}