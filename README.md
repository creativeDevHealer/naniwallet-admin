# Nani Wallet Admin Dashboard

A comprehensive admin dashboard for managing users, KYC verifications, and monitoring the Nani Wallet platform.

## 🚀 Features

### 👥 User Management
- **User List**: View all registered users with search and filtering
- **User Details**: Comprehensive user profiles with transaction stats
- **User Status**: Activate/deactivate user accounts
- **Search & Filter**: Find users by name, email, or KYC status

### 🛡️ KYC Management
- **KYC Queue**: View pending KYC submissions
- **Document Review**: View uploaded identity documents
- **Approval Workflow**: Approve or reject KYC submissions
- **Review Notes**: Add detailed review comments
- **Status Tracking**: Monitor KYC completion rates

### 📊 Dashboard Analytics
- **User Statistics**: Total users, active users, verification rates
- **KYC Analytics**: Status distribution, completion rates
- **Transaction Metrics**: Volume, success rates, trends
- **Visual Charts**: Pie charts and bar graphs for data visualization

### 🔐 Security Features
- **Role-Based Access**: Super Admin, Admin, Moderator roles
- **Permission System**: Granular permissions for different actions
- **Secure Authentication**: JWT-based admin authentication
- **Session Management**: Automatic logout on token expiration

## 🛠️ Technology Stack

- **Frontend**: React 18 with TypeScript
- **UI Framework**: Ant Design (antd)
- **Routing**: React Router v6
- **Charts**: Recharts
- **HTTP Client**: Axios
- **State Management**: React Context
- **Styling**: CSS-in-JS with Ant Design theming

## 📦 Installation

1. **Navigate to admin directory**
   ```bash
   cd naniwallet-admin
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   # Create .env file
   echo "REACT_APP_API_URL=http://localhost:3000/api" > .env
   ```

4. **Start development server**
   ```bash
   npm start
   ```

The admin dashboard will be available at `http://localhost:3001`

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the admin directory:

```env
# Backend API URL
REACT_APP_API_URL=http://localhost:3000/api

# Optional: Custom port
PORT=3001
```

### Backend Requirements
Ensure the Nani Wallet backend is running with admin routes enabled:

```bash
cd naniwallet-backend
npm run dev
```

## 🎯 Initial Setup

### 1. Create Super Admin Account

Visit `http://localhost:3001/setup` to create the first admin account, or use the API:

```bash
curl -X POST http://localhost:3000/api/admin/setup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "superadmin",
    "email": "admin@naniwallet.com",
    "password": "securepassword123",
    "fullName": "Super Administrator"
  }'
```

### 2. Login to Dashboard

1. Go to `http://localhost:3001/login`
2. Enter your super admin credentials
3. Access the full admin dashboard

## 📚 Usage Guide

### User Management

1. **View Users**: Navigate to "Users" from the sidebar
2. **Search Users**: Use the search bar to find specific users
3. **Filter by KYC**: Filter users by their KYC verification status
4. **User Details**: Click "View" to see detailed user information
5. **Manage Status**: Activate or deactivate user accounts

### KYC Management

1. **Review Queue**: Navigate to "KYC Management"
2. **Filter Submissions**: View pending, approved, or rejected KYCs
3. **Review Documents**: Click "View Details" to examine submissions
4. **Make Decisions**: Approve or reject KYC submissions with notes
5. **Track Progress**: Monitor KYC completion rates

### Dashboard Analytics

1. **Overview**: View key metrics on the dashboard
2. **User Stats**: Monitor user growth and verification rates
3. **KYC Analytics**: Track KYC submission and approval trends
4. **Transaction Data**: Monitor platform transaction volume

## 🔐 Admin Roles & Permissions

### Super Admin
- Full access to all features
- Can create other admin accounts
- Can modify system settings

### Admin
- User management (view, edit)
- KYC management (approve, reject)
- Dashboard analytics (view)
- Limited user deletion rights

### Moderator
- KYC management (approve, reject)
- User management (view only)
- Dashboard analytics (view)

## 🎨 UI Components

### Layout
- **Responsive Design**: Works on desktop and tablet
- **Sidebar Navigation**: Collapsible menu with icons
- **Header**: User info and logout functionality
- **Content Area**: Dynamic page content

### Tables
- **Pagination**: Handle large datasets efficiently
- **Sorting**: Sort by various columns
- **Filtering**: Advanced search and filter options
- **Actions**: Inline action buttons

### Forms
- **Validation**: Real-time form validation
- **Error Handling**: User-friendly error messages
- **Loading States**: Visual feedback during operations

## 🧪 Testing

### Manual Testing
1. **Start backend**: `cd naniwallet-backend && npm run dev`
2. **Start admin dashboard**: `cd naniwallet-admin && npm start`
3. **Create super admin**: Visit `/setup` endpoint
4. **Test features**: Login and test all functionality

### API Testing
```bash
# Test admin login
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username": "superadmin", "password": "your-password"}'

# Test dashboard stats (with token)
curl -X GET http://localhost:3000/api/admin/stats \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🚀 Deployment

### Development
```bash
npm start
```

### Production Build
```bash
npm run build
```

Serve the built files with a web server like nginx or serve them from your backend.

### Environment Configuration
Update `.env` for production:

```env
REACT_APP_API_URL=https://api.naniwallet.com/api
```

## 📁 Project Structure

```
naniwallet-admin/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── DashboardLayout.tsx    # Main layout component
│   │   └── ProtectedRoute.tsx     # Route protection
│   ├── contexts/
│   │   └── AuthContext.tsx        # Admin authentication
│   ├── pages/
│   │   ├── LoginPage.tsx          # Admin login
│   │   ├── DashboardPage.tsx      # Analytics dashboard
│   │   ├── UsersPage.tsx          # User management
│   │   ├── KYCPage.tsx            # KYC management
│   │   ├── KYCDetailsPage.tsx     # KYC review details
│   │   └── UserDetailsPage.tsx    # User details
│   ├── services/
│   │   └── adminAPI.ts            # API client
│   ├── App.tsx                    # Main app component
│   ├── index.tsx                  # App entry point
│   └── index.css                  # Global styles
├── package.json
└── README.md
```

## 🤝 Contributing

1. Follow React/TypeScript best practices
2. Use Ant Design components consistently
3. Implement proper error handling
4. Add loading states for async operations
5. Ensure responsive design

## 📄 License

This project is part of the Nani Wallet platform and follows the same licensing terms.

## 🆘 Support

For admin dashboard support:
- Check backend API connectivity
- Verify admin account permissions
- Review browser console for errors
- Contact the development team