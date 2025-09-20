import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import Home from './components/Home.jsx'
import Poll from './components/Poll.jsx'
import Profile from './components/Profile.jsx'
import Login from './components/Login.jsx'
import Register from './components/Register.jsx'
import Verify from './helpers/Verify.jsx'
import VerifyEmail from './helpers/VerifyEmail.jsx'
import ResetPassword from './helpers/ResetPassword.jsx'
import Error from './helpers/Error.jsx'

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/poll/:id', element: <Poll /> },
  { path: '/profile/:id', element: <Profile /> },
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  { path: '/verify/:token', element: <Verify /> },
  { path: '/verify-email/:token', element: <VerifyEmail /> },
  { path: '/reset-password/:token', element: <ResetPassword /> },
  { path: '*', element: <Error /> }
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)