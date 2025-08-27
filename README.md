# Employee Manager - Frontend

A modern React-based employee management system with real-time chat functionality, task management, and role-based authentication.

## 🚀 Features

### Owner Panel
- **Employee Management**: Add, edit, view, and delete employee records
- **Task Management**: Create, assign, and track tasks with priority levels
- **Real-time Chat**: Communicate with employees instantly
- **Dashboard Analytics**: Overview of employees, tasks, and system statistics

### Employee Panel
- **Task Dashboard**: View assigned tasks with status tracking
- **Profile Management**: Update personal information and security settings
- **Real-time Chat**: Direct communication with owners
- **Task Status Updates**: Mark tasks as pending, in-progress, or completed

### Authentication System
- **Dual Login**: Separate authentication flows for owners and employees
- **Account Setup**: Employee invitation and account setup process
- **Access Code Verification**: SMS-based verification for owners
- **Password Reset**: OTP-based password recovery system

## 🛠️ Tech Stack

- **Frontend**: React 18 with Vite
- **State Management**: Redux Toolkit
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS with custom glass morphism design
- **Real-time Communication**: Socket.io Client
- **HTTP Client**: Axios
- **Icons**: React Icons
- **Notifications**: React Toastify
- **Charts**: Recharts

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd employee-manager-FE
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   VITE_API_BASE_URL=https://localhost:8080/api
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

## 🏗️ Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── owner/           # Owner-specific components
│   ├── employee/        # Employee-specific components
│   ├── CustomSelect.jsx # Custom dropdown component
│   ├── CustomDatePicker.jsx
│   └── Navbar.jsx       # Main navigation
├── pages/               # Page components
│   ├── owner/          # Owner panel pages
│   ├── employee/       # Employee panel pages
│   ├── LoginChoice.jsx # Role selection page
│   ├── Register.jsx    # User registration
│   ├── VerifyOTP.jsx   # OTP verification
│   └── ResetPassword.jsx
├── layouts/            # Layout components
│   ├── owner/         # Owner layout
│   └── employee/      # Employee layout
├── routes/            # Route configuration
│   ├── RootRouter.jsx # Main router
│   ├── OwnerRoute.jsx # Protected owner routes
│   ├── EmployeeRoute.jsx # Protected employee routes
│   └── AuthRoute.jsx  # Authentication routes
├── redux/             # State management
│   ├── features/      # Redux slices
│   ├── store.js       # Redux store
│   └── rootReducer.js # Root reducer
├── config/            # Configuration files
│   ├── axios.js       # API client setup
│   └── socket.js      # Socket.io client
├── context/           # React contexts
│   ├── AuthContext.jsx
│   └── RouteLoadingContext.jsx
└── assets/            # Static assets
```

## 🎨 UI/UX Features

- **Glass Morphism Design**: Modern frosted glass aesthetic
- **Dark Theme**: Elegant dark color scheme with purple/pink gradients
- **Responsive Layout**: Mobile-first responsive design
- **Smooth Animations**: CSS transitions and keyframe animations
- **Loading States**: Beautiful loading overlays and skeletons
- **Toast Notifications**: User-friendly success/error messages

## 🔐 Authentication Flow

### Owner Authentication
1. Enter phone number
2. Receive and verify SMS access code
3. Access owner dashboard

### Employee Authentication
1. Receive invitation email with setup link
2. Create username and password
3. Login with credentials
4. Access employee dashboard

## 📡 Real-time Features

- **Live Chat**: Instant messaging between owners and employees
- **Online Status**: Real-time user presence indicators
- **Typing Indicators**: Show when users are typing
- **Message Notifications**: Real-time message delivery

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start development server

# Production
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Run ESLint
```

## 🌐 API Integration

The frontend communicates with the backend through RESTful APIs and WebSocket connections:

- **REST API**: CRUD operations for employees, tasks, and authentication
- **WebSocket**: Real-time chat and notifications
- **File Upload**: Profile picture and document uploads

## 🎯 Key Components

### Custom Components
- **CustomSelect**: Enhanced dropdown with search and animations
- **CustomDatePicker**: Beautiful calendar picker
- **Glass Cards**: Reusable glass morphism containers

### Layout System
- **OwnerLayout**: Sidebar navigation for owner panel
- **EmployeeLayout**: Simplified layout for employees
- **Responsive Navigation**: Adaptive navigation based on role

### State Management
- **Redux Toolkit**: Centralized state management
- **Async Thunks**: API call handling with loading states
- **Persistent Storage**: Token and user data persistence

## 🚀 Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy to your hosting provider**
   - The `dist` folder contains the production build
   - Configure your web server to serve the `index.html` for all routes

## 🔧 Configuration

### Environment Variables
- `VITE_API_BASE_URL`: Backend API endpoint

### Axios Configuration
- Automatic token injection for authenticated requests
- Request/response interceptors for error handling

### Socket.io Configuration
- WebSocket connection with credentials
- Automatic reconnection handling

## 🎨 Styling

The application uses Tailwind CSS with custom utilities:

- **Glass morphism effects**: `glass-card`, `glass-button`
- **Gradient backgrounds**: Custom gradient utilities
- **Animation classes**: Smooth transitions and hover effects
- **Responsive design**: Mobile-first approach

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Known Issues

- Chat messages may occasionally require page refresh for real-time updates
- File upload progress indicators could be improved
- Mobile navigation could be optimized for smaller screens