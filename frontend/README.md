# Collaborative Code Editor

A real-time collaborative code editor built with Next.js, Node.js, Socket.io, and MongoDB. Features multi-language code execution, user authentication, room management, and real-time collaboration.

## 🚀 Features

### Core Features
- **Real-time Collaboration**: Multiple users can edit code simultaneously in the same room
- **Multi-language Support**: Execute code in 15+ programming languages
- **User Authentication**: JWT-based authentication with sign up/sign in functionality
- **Room Management**: Create and join rooms with password protection
- **Live Code Execution**: Run code and see results in real-time
- **File Management**: Support for multiple files in a single room
- **Command Input**: Bash-like command input in the output panel

### Supported Programming Languages
- JavaScript (Node.js 18.15.0)
- Python (3.10.0)
- C++ (10.2.0)
- Java (15.0.2)
- Go (1.16.2)
- Ruby (3.0.0)
- PHP (8.0.0)
- C# (10.0)
- Rust (1.52.1)
- Swift (5.3.3)
- TypeScript (4.2.3)
- Kotlin (1.5.0)
- Scala (3.0.0)
- Perl (5.32.1)
- R (4.0.4)

### Technical Stack
- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, Socket.io
- **Database**: MongoDB with Prisma ORM
- **Code Execution**: Piston API
- **Authentication**: JWT with bcrypt
- **Real-time**: Socket.io for live collaboration

## 📁 Project Structure

```
collab-code-editor/
├── frontend/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/             # Next.js app router
│   │   ├── components/      # React components
│   │   └── utils/           # Utility functions
│   ├── package.json
│   └── README.md
├── backend/                  # Node.js backend server
│   ├── controllers/         # Route controllers
│   ├── middleware/          # Express middleware
│   ├── prisma/             # Database schema and migrations
│   ├── routes/             # API routes
│   ├── utils/              # Utility functions
│   ├── server.js           # Main server file
│   └── package.json
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB database
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone <repository-url>
cd collab-code-editor
```

### 2. Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Set up environment variables by creating a `.env` file:
```env
MONGO_URI=mongodb://localhost:27017/collab-editor
JWT_SECRET=your-super-secret-jwt-key
PORT=5000
```

Generate Prisma client:
```bash
npx prisma generate
```

Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

Navigate to the frontend directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 🎯 Usage Guide

### Getting Started

1. **Open the Application**: Navigate to `http://localhost:3000`

2. **Authentication**: 
   - Click "Sign Up" to create a new account
   - Or click "Sign In" if you already have an account

3. **Joining a Room**:
   - Click "Join Room" in the header
   - Enter a room ID and password (default: "123")
   - Click "Join Room"

4. **Creating a Room**:
   - Click "Create Room" in the join room modal
   - Enter a room name and optional password
   - Click "Create Room"

### Collaborative Features

- **Real-time Editing**: All users in the same room see code changes in real-time
- **Language Selection**: Choose from 15+ programming languages
- **Code Execution**: Click the "Run" button to execute code
- **Output Panel**: View execution results and use command input
- **File Management**: Create and switch between multiple files

### Room Management

- **Room Passwords**: Rooms can be protected with passwords
- **User Tracking**: See who's currently in the room
- **Persistent Code**: Code is saved and persists between sessions
- **Multiple Files**: Support for multiple files per room

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login

### Rooms
- `POST /api/rooms/create` - Create a new room
- `GET /api/rooms/:roomId` - Get room information

### Socket.io Events
- `joinRoom` - Join a collaborative room
- `codeChange` - Broadcast code changes
- `languageChange` - Change programming language
- `runCode` - Execute code
- `roomMembersUpdate` - Update room member list

## 🗄️ Database Schema

### User Model
```prisma
model User {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  email     String   @unique
  password  String?
  googleId  String?
  name      String?
  roomIds   String[] // Array of Room IDs
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  deletedAt DateTime?
}
```

### Room Model
```prisma
model Room {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  roomId      String   @unique
  userIds     String[] // Array of User IDs
  password    String   @default("123")
  tokenHash   String?
  code        String?  @default("")
  language    String   @default("javascript")
  output      String?  @default("")
  files       Json?    // Array of file objects
  currentFile String?  @default("main.js")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  deletedAt   DateTime?
}
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt for password security
- **Room Passwords**: Optional room-level access control
- **CORS Configuration**: Proper cross-origin resource sharing
- **Input Validation**: Server-side validation for all inputs

## 🚀 Deployment

### Backend Deployment
1. Set up environment variables on your hosting platform
2. Install dependencies: `npm install`
3. Generate Prisma client: `npx prisma generate`
4. Start the server: `npm start`

### Frontend Deployment
1. Build the application: `npm run build`
2. Start the production server: `npm start`
3. Or deploy to Vercel/Netlify for static hosting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 🆘 Support

For issues and questions:
1. Check the existing issues
2. Create a new issue with detailed information
3. Include error messages and steps to reproduce

## 🔄 Recent Updates

- ✅ Real-time collaboration with Socket.io
- ✅ Multi-language code execution via Piston API
- ✅ User authentication with JWT
- ✅ Room management with password protection
- ✅ File management system
- ✅ Command input in output panel
- ✅ Prisma ORM integration
- ✅ MongoDB database support
- ✅ Modern UI with Tailwind CSS
- ✅ TypeScript support
