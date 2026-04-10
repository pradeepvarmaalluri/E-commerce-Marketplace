# E-Commerce Frontend

A professional React-based frontend for the E-Commerce marketplace application built with Material-UI, Redux Toolkit, and modern React patterns.

## 🚀 Features

- **Professional UI/UX**: Clean, modern design with Material-UI components
- **Role-based Access**: Support for Buyer, Seller, and Admin roles
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **State Management**: Redux Toolkit with async thunks
- **Form Validation**: Formik with Yup validation schemas
- **Smooth Animations**: CSS transitions and hover effects
- **Reusable Components**: Modular component architecture

## 🛠️ Tech Stack

- **React 19** - Frontend framework
- **Material-UI (MUI)** - Component library
- **Redux Toolkit** - State management
- **React Router** - Client-side routing
- **Formik + Yup** - Form handling and validation
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework

## 📁 Project Structure

```
src/
├── components/
│   ├── auth/           # Authentication components
│   ├── layout/         # Layout components (Navbar, Sidebar, Footer)
│   └── ui/             # Reusable UI components
├── pages/
│   ├── auth/           # Authentication pages
│   ├── products/       # Product-related pages
│   ├── cart/           # Shopping cart pages
│   ├── orders/         # Order management pages
│   ├── profile/        # User profile pages
│   ├── seller/         # Seller dashboard pages
│   └── admin/          # Admin dashboard pages
├── store/
│   └── slices/         # Redux slices
├── services/
│   └── api.js          # API service layer
└── App.js              # Main application component
```

## 🎨 Design System

### Color Palette
- **Primary**: #1976d2 (Blue)
- **Secondary**: #dc004e (Pink)
- **Success**: #2e7d32 (Green)
- **Warning**: #ed6c02 (Orange)
- **Error**: #d32f2f (Red)
- **Background**: #ffffff (White)
- **Surface**: #f5f5f5 (Light Gray)

### Typography
- **Font Family**: Segoe UI, Tahoma, Geneva, Verdana, sans-serif
- **Headings**: Bold, clear hierarchy
- **Body Text**: Readable, accessible contrast

### Components
- **Border Radius**: 5px (consistent throughout)
- **Shadows**: Subtle elevation with hover effects
- **Transitions**: Smooth 0.3s cubic-bezier animations
- **Spacing**: 8px grid system

## 🔧 Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

## 🌐 API Integration

The frontend integrates with the following backend services:

- **User Service** (Port 8081): Authentication, user management
- **Product Service** (Port 8087): Products, categories, cart
- **Order Service**: Order management, tracking
- **Payment Service**: Payment processing
- **Review Service**: Product reviews
- **Messaging Service**: User communications

## 🔐 Authentication & Authorization

### User Roles
- **BUYER**: Can browse products, add to cart, place orders
- **SELLER**: Can manage products, view orders, access seller dashboard
- **ADMIN**: Full system access, user management, analytics

### Protected Routes
- Routes are protected based on user roles
- Automatic redirect to login for unauthenticated users
- Role-based access control for admin/seller features

## 📱 Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Breakpoints**: 
  - xs: 0px
  - sm: 600px
  - md: 900px
  - lg: 1200px
  - xl: 1536px

## 🎭 Animations & Interactions

- **Hover Effects**: Subtle elevation and transform changes
- **Loading States**: Spinner animations for async operations
- **Transitions**: Smooth page and component transitions
- **Micro-interactions**: Button press feedback, form validation

## 🧩 Reusable Components

### UI Components
- **Button**: Custom styled button with variants
- **Card**: Flexible card component with header, body, footer
- **Modal**: Accessible modal with sticky header/footer
- **TextField**: Form input with validation styling

### Layout Components
- **Navbar**: Responsive navigation with user menu
- **Sidebar**: Role-based navigation menu
- **Footer**: Site-wide footer with links

## 🔄 State Management

### Redux Slices
- **authSlice**: User authentication and profile
- **productSlice**: Products, categories, filters
- **cartSlice**: Shopping cart management
- **orderSlice**: Order history and management
- **uiSlice**: UI state (modals, sidebar, notifications)

### Async Actions
- API calls handled with Redux Toolkit async thunks
- Loading states managed automatically
- Error handling with user-friendly messages

## 📝 Form Handling

- **Formik**: Form state management
- **Yup**: Schema validation
- **Error Display**: Real-time validation feedback
- **Modal Forms**: Forms displayed in modals with sticky headers

## 🚀 Getting Started

1. Ensure the backend services are running
2. Update API endpoints in `src/services/api.js` if needed
3. Run `npm start` to start the development server
4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📋 TODO

- [ ] Complete authentication forms implementation
- [ ] Add form validation modals
- [ ] Implement smooth animations
- [ ] Add success/error notifications
- [ ] Complete all page implementations
- [ ] Add unit tests
- [ ] Add error boundaries
- [ ] Implement offline support

## 🤝 Contributing

1. Follow the existing code structure
2. Use TypeScript for new components
3. Maintain consistent styling
4. Write meaningful commit messages
5. Test thoroughly before submitting

## 📄 License

This project is part of the E-Commerce Marketplace application.