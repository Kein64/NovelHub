# NOVELHUB : AN INTERACTIVE WEB-BASED PLATFORM FOR READERS AND WRITERS

A modern web application for reading and managing digital novels with user authentication, role-based access, and interactive features.

## 🚀 Features

### Core Functionality
- **Novel Library**: Browse and search through a collection of digital novels
- **Reading Interface**: Dedicated reading window with PDF and text file support
- **User Authentication**: Secure login/signup system with role-based access
- **Premium Content**: Purchase system for premium novels
- **User Reviews**: Rate and review novels with moderation
- **Forum System**: Community discussions with posts, comments, and replies

### User Roles
- **Readers**: Browse, read, review, and purchase novels
- **Authors**: Publish and manage their own novels
- **Admins**: Full system management including user and novel administration

### Advanced Features
- **Content Moderation**: Bad words filtering for user-generated content
- **Responsive Design**: Modern UI with smooth animations and transitions
- **Search & Filter**: Sort novels by ratings, newest, genre, and more
- **File Support**: PDF and text file reading capabilities
- **Purchase History**: Track and manage purchased novels
- **Usage Analytics & Reports**: Track views/reads/purchases, admin charts, and PDF export

## 🛠️ Tech Stack

### Frontend
- **React.js**: Modern UI framework
- **React Router DOM**: Client-side routing
- **CSS3**: Custom styling with animations and transitions
- **Local Storage**: Client-side data persistence

### Backend
- **Node.js**: Server runtime
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: Object Data Modeling
- **JWT**: Authentication tokens

## 📁 Project Structure

```
NovelHub/
├── backend/
│   ├── models/
│   │   ├── Novel.js
│   │   ├── NovelUsage.js
│   │   ├── Post.js
│   │   └── user.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── forum.js
│   │   ├── novels.js
│   │   ├── usage.js
│   │   └── user.js
│   ├── middleware/
│   │   └── authCheck.js
│   └── server.js
└── frontend/
    └── novelhub-react/
        ├── public/
        │   ├── books/    # Novel content files
        │   └── covers/   # Novel cover images
        └── src/
            ├── components/
            │   ├── Navbar.jsx
            │   └── UsageReport.jsx
            ├── pages/
            │   ├── AdminDashboard.jsx
            │   ├── AuthorDashboard.jsx
            │   ├── EditNovel.jsx
            │   ├── Forum.jsx
            │   ├── Home.jsx
            │   ├── Library.jsx
            │   ├── Login.jsx
            │   ├── MyPurchases.jsx
            │   ├── NovelDetail.jsx
            │   ├── ReadNovel.jsx
            │   └── Signup.jsx
            ├── App.js
            └── index.css
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB installed and running
- npm or yarn package manager

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the backend server:
   ```bash
   npm start
   ```
   The server will run on `http://localhost:5000`

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend/novelhub-react
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```
   The app will open on `http://localhost:3000`

### Running Both Servers
From the backend directory, you can run both servers simultaneously:
```bash
npm run both
```

## 🎨 UI/UX Features

### Design System
- **Color Scheme**: Red, white, and sky blue theme
- **Typography**: Clean, readable fonts with black titles
- **Animations**: Smooth transitions and hover effects
- **Responsive**: Mobile-friendly design

### Key Pages
- **Home**: Landing page with animated overlay and brand introduction
- **Library**: Novel browsing with search and filter capabilities
- **Novel Detail**: Individual novel information with cover image and description
- **Reading Window**: Dedicated space for novel content consumption
- **Dashboards**: Role-specific management interfaces

## 📊 Usage Report & Analytics

Admins can analyze platform engagement over a selected date range and export reports.

### What it provides
- Total usage events across actions
- Breakdown by action type: view, read, purchase, bookmark, review
- Top novels and active users
- PDF report export for the selected date range

### Where to find it
- Available in the admin dashboard UI via the `UsageReport` component
- Date pickers to set start/end dates, with charts powered by Chart.js
- One-click "Download PDF Report" button

### Backend endpoints
- `POST /api/usage/track` (auth required): Record an event `{ novelId, action, duration? }`
- `GET /api/usage/stats?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` (admin): Aggregated stats
- `GET /api/usage/report?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&format=pdf|json` (admin): Detailed report and PDF export

Notes:
- Dates are normalized with India Standard Time offset for consistent daily ranges.
- PDF exports include summary and per-novel breakdown with unique user counts and total reading duration.

## 🔐 Authentication & Security

### User Management
- JWT-based authentication
- Role-based access control (Reader, Author, Admin)
- Secure password handling
- Session management with localStorage

### Content Moderation
- Bad words filtering for reviews, comments, and forum posts
- Custom moderation system for user-generated content

## 📚 Novel Management

### File Support
- **PDF Files**: Direct browser viewing
- **Text Files**: Paginated reading with chapter splitting
- **Cover Images**: High-quality novel covers
- **Metadata**: Title, author, genre, description, and pricing

### Publishing System
- Authors can publish new novels
- Admin approval system
- Premium content designation
- Rich novel descriptions

## 💬 Community Features

### Forum System
- Create discussion posts
- Comment and reply functionality
- Moderation for all user content
- Community engagement tools

### Review System
- Rate novels (1-5 stars)
- Write detailed reviews
- View average ratings
- Moderation for review content

## 🛡️ Admin Features

### User Management
- View all registered users
- Delete user accounts
- Role management
- User data export/import

### Novel Management
- Approve/reject novel submissions
- Edit novel information
- Delete novels
- Manage premium content
 - Generate usage analytics and export PDF reports

## 🔧 Development

### Code Quality
- Clean, humanized variable and function names
- Comment-free codebase for maintainability
- Consistent code formatting
- Modular component structure

### API Endpoints
- RESTful API design
- Proper error handling
- Authentication middleware
- File serving capabilities

## 📝 License

This project is developed for educational purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues or questions, please check the project documentation or create an issue in the repository.

---

**NovelHub** - Where stories come to life digitally.
