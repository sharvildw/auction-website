# Anime Auction Hub 🏮

A full-stack, premium, anime-themed auction platform built with Node.js, Express, MongoDB, and Bootstrap 5. 

## 🚀 Features
- **User Authentication**: Secure registration and login with JWT and HTTP-only cookies.
- **Role-Based Access**: Distinct `user` and `admin` roles.
- **Admin Dashboard**: Manage auctions, create new products, and view platform statistics.
- **Real-Time Bidding**: Users can place bids on active auctions, with validation to ensure bids are higher than the current highest bid.
- **Automated Auctions**: A `node-cron` background job automatically closes auctions when the timer expires and declares the highest bidder as the winner.
- **Winner Hall of Fame**: A dedicated page displaying past winners and their winning bids.
- **User Dashboard**: Users can track their active bids, winning history, and saved wishlist items.
- **Dark/Light Mode**: Dynamic theme toggling.
- **Premium UI**: Anime-inspired dark neon aesthetic with smooth hover animations and glassmorphism.

## 🛠️ Technology Stack
- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Bootstrap 5
- **Backend**: Node.js, Express.js
- **Database**: MongoDB & Mongoose
- **Authentication**: JWT, bcryptjs, cookie-parser
- **Automation**: node-cron

## 📦 Installation & Setup

1. **Clone the repository** (if applicable) or download the source code.
2. **Install Dependencies**:
   \`\`\`bash
   npm install
   \`\`\`
3. **Environment Variables**: The `.env` file is pre-configured for local testing.
   \`\`\`env
   PORT=5000
   CLIENT_ORIGIN=http://localhost:5000
   MONGO_URI=mongodb://127.0.0.1:27017/anime_auction
   JWT_SECRET=supersecretanimekey123
   JWT_EXPIRE=30d
   NODE_ENV=development
   \`\`\`
4. **Start MongoDB**: Ensure your local MongoDB server is running on port 27017.
5. **Run the Server**:
   \`\`\`bash
   npm start
   # or for development with nodemon:
   npm run dev
   \`\`\`
6. **Seed the Database** (Optional):
   \`\`\`bash
   npm run data:import
   \`\`\`
7. **Access the Application**: Open your browser and navigate to `http://localhost:5000`.

## 🔑 Test Credentials (Seed Data)
If you ran the `data:import` script, you can use the following credentials to test the application:

**Admin User:**
- **Email:** `admin@example.com`
- **Password:** `password123`

**Standard User:**
- **Email:** `john@example.com`
- **Password:** `password123`

## 📡 Core API Endpoints

### Authentication (`/api/auth`)
- `POST /register`: Register a new user
- `POST /login`: Authenticate user and get token
- `POST /logout`: Clear auth cookie
- `GET /profile`: Get current logged-in user profile

### Products (`/api/products`)
- `GET /`: Fetch all products
- `GET /:id`: Fetch single product by ID

### Bids (`/api/bids`)
- `POST /`: Place a new bid (Private)
- `GET /:productId`: Get all bids for a specific product
- `GET /user/my-bids`: Get all bids placed by the logged-in user (Private)

### Admin (`/api/admin`) - Admin Only
- `GET /stats`: Get platform statistics
- `POST /products`: Create a new auction
- `PUT /products/:id`: Update an auction
- `DELETE /products/:id`: Delete an auction

### Wishlist (`/api/wishlist`)
- `GET /`: Get user's wishlist (Private)
- `POST /`: Add/Remove product to wishlist (Private)

### Winners (`/api/winners`)
- `GET /`: Fetch all declared winners

## 🎨 Theme Architecture
The frontend uses standard Bootstrap 5, heavily customized via CSS variables in `frontend/css/style.css` to create a neon-glow anime aesthetic. The Dark/Light mode toggle dynamically updates the `:root` variables.
