☕ Coffee Shop Management System

A simple full-stack coffee shop app built with Node.js, Express, MongoDB, and React Native (Expo).
Users can view the full menu or get a random “Surprise Me” item from the database.

🚀 Features

MongoDB Atlas database with menu items

Express backend with REST API

React Native (Expo) frontend

Buttons for Full Menu and Surprise Me

Modern UI with styled cards and stock status

🛠️ Tech Stack

Frontend: React Native (Expo)

Backend: Node.js, Express.js

Database: MongoDB Atlas (via Mongoose)

⚙️ Setup
1. Backend
cd backend
npm install
cp .env.example .env
# Add your MongoDB Atlas URI in .env
npm run seed      # Insert sample data
npm start         # Run server on port 3000

2. Frontend
cd frontend
npm install
npm start


For web: use http://localhost:3000 in BASE_URL

For Android emulator: use http://10.0.2.2:3000

For physical device: use your PC’s IP (e.g. http://192.168.x.x:3000)

📦 API Endpoints
Method	Endpoint	Description
GET	/menu	Get all menu items
GET	/menu/random	Get one random in-stock item
🧩 Example Data
Name	Category	Price	In Stock
Espresso	Hot Drinks	800.50	✅
Cappuccino	Hot Drinks	550.50	✅
Iced Coffee	Cold Drinks	800.00	✅
Latte	Hot Drinks	900.00	✅
Croissant	Pastries	700.50	✅
Muffin	Pastries	400.00	❌
🧑‍💻 Author

Developed for the Midterm Project — Coffee Shop Management System.
Feel free to modify or extend with images, categories, or ordering features.