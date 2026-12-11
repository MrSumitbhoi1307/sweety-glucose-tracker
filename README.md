# Sweety – Blood Glucose Tracker (React, Express, PostgreSQL)

## Setup (Node 20.6+, PostgreSQL)
    createdb sweety            # or: CREATE DATABASE sweety;
    cd server
    cp .env.example .env       # set your password and JWT_SECRET
    npm install
    npm run seed               # creates tables + demo user
    npm start
    # second terminal
    cd client && npm install && npm run dev
    # tests
    cd server && npm test

Demo login: demo@sweety.app / demo1234

## Notes
Assumptions
- "Today" is calculated in Asia/Kolkata time.
- "Monthly" means the whole month before the selected date.

With more time
- Pagination, API integration tests, Docker, profile page.
