import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Error() {
    const navigate = useNavigate()

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate('/')
        }, 5000)

        return () => clearTimeout(timer)
    }, [navigate])

    return <div className='flex flex-col items-center justify-center h-screen'>
        <h1 className='text-3xl font-bold mb-4'>Error</h1>
        <p>You will be redirected to the main page in 5 seconds...</p>
    </div>
}
