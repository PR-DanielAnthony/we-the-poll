# ReactJS-PHP Polling App
Polling system built with ReactJS and PHP, using SQL for data storage. It features secure login, account management, and an interactive polling system where users can vote, predict outcomes, and contribute their own polls.

## About
This app is a ReactJS and PHP-based polling platform where users can vote between two options on active polls and view results once they close. Each poll runs for a set duration, with the backend tracking votes, tallying outcomes, and recording user participation. Users can also create and submit their own polls, making the platform both engaging and community-driven.

## How to install & run
- Download and install [XAMPP](https://www.apachefriends.org/download.html) (or your preferred Apache/MySQL setup).
- Download [PHPMailer](https://github.com/PHPMailer/PHPMailer) and place the extracted `PHPMailer` composer folder inside your backend folder.
- Import `we_the_poll.sql` into phpMyAdmin (or run it in your SQL server of choice).
- In your backend folder, copy `.env.example` and rename it to `.env`.
   - Fill in the values for:
     - `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` (for `connect.php`)
     - `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_PORT`, `MAIL_FROM`, `MAIL_FROM_NAME`, `APP_URL` (for `functions.php`)
- For the backend:
   - Create a folder (e.g., `api`) inside `xampp/htdocs`.
   - Copy the backend folder contents into this new folder.
- For the frontend:
```
   cd frontend
   npm install
   npm install axios framer-motion react-router-dom
   npm run dev
```

Open your browser in http://localhost:5173/

## Features
- Secure login, registration, and logout
- Email verification & password recovery
- Browse, vote, and view poll results
- Predict poll outcomes
- User profiles with statistics
- Create and submit polls