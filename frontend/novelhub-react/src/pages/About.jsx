import React from "react";

export default function About() {
  return (
    <div className="about-container">
      <div className="about-hero">
        <h1>About NovelHub</h1>
        <p className="about-subtitle">
          A modern digital novel reading platform that brings stories to life
        </p>
      </div>

      <div className="about-content">
        <section className="about-section">
          <h2>Our Mission</h2>
          <p>
            NovelHub is designed to provide readers, authors, and administrators with a comprehensive 
            digital reading experience. We believe in making literature accessible to everyone while 
            providing powerful tools for content creators and community engagement.
          </p>
        </section>

        <section className="about-section">
          <h2>🚀 Key Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>📚 Digital Library</h3>
              <p>Browse and search through an extensive collection of digital novels with advanced filtering options.</p>
            </div>
            <div className="feature-card">
              <h3>📖 Reading Interface</h3>
              <p>Dedicated reading window supporting both PDF and text files with smooth navigation.</p>
            </div>
            <div className="feature-card">
              <h3>🔐 User Authentication</h3>
              <p>Secure login/signup system with role-based access control for readers, authors, and admins.</p>
            </div>
            <div className="feature-card">
              <h3>💎 Premium Content</h3>
              <p>Purchase system for premium novels with secure transaction handling.</p>
            </div>
            <div className="feature-card">
              <h3>⭐ Reviews & Ratings</h3>
              <p>Rate and review novels with moderation to maintain quality content.</p>
            </div>
            <div className="feature-card">
              <h3>💬 Community Forum</h3>
              <p>Engage in discussions with posts, comments, and replies in a moderated environment.</p>
            </div>
            <div className="feature-card">
              <h3>🔍 Advanced Search</h3>
              <p>Find novels by title, author, genre, or rating with real-time search results.</p>
            </div>
            <div className="feature-card">
              <h3>📱 Responsive Design</h3>
              <p>Modern UI with smooth animations and mobile-friendly design for all devices.</p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>👥 User Roles</h2>
          <div className="roles-grid">
            <div className="role-card">
              <h3>📖 Readers</h3>
              <ul>
                <li>Browse and search novels</li>
                <li>Read digital content</li>
                <li>Rate and review novels</li>
                <li>Purchase premium content</li>
                <li>Participate in forum discussions</li>
                <li>Track reading history</li>
              </ul>
            </div>
            <div className="role-card">
              <h3>✍️ Authors</h3>
              <ul>
                <li>Publish new novels</li>
                <li>Manage novel content</li>
                <li>Set premium pricing</li>
                <li>Edit novel information</li>
                <li>View reader feedback</li>
                <li>Access author dashboard</li>
              </ul>
            </div>
            <div className="role-card">
              <h3>⚙️ Administrators</h3>
              <ul>
                <li>Manage all users</li>
                <li>Approve novel submissions</li>
                <li>Moderate content</li>
                <li>System configuration</li>
                <li>Data analytics</li>
                <li>Full system control</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>🛠️ Technologies Used</h2>
          <div className="tech-grid">
            <div className="tech-category">
              <h3>Frontend</h3>
              <div className="tech-items">
                <span className="tech-item">React.js</span>
                <span className="tech-item">React Router DOM</span>
                <span className="tech-item">CSS3</span>
                <span className="tech-item">Local Storage</span>
                <span className="tech-item">React Toastify</span>
              </div>
            </div>
            <div className="tech-category">
              <h3>Backend</h3>
              <div className="tech-items">
                <span className="tech-item">Node.js</span>
                <span className="tech-item">Express.js</span>
                <span className="tech-item">MongoDB</span>
                <span className="tech-item">Mongoose</span>
                <span className="tech-item">JWT</span>
                <span className="tech-item">bcryptjs</span>
                <span className="tech-item">cors</span>
                <span className="tech-item">dotenv</span>
              </div>
            </div>
            <div className="tech-category">
              <h3>Development</h3>
              <div className="tech-items">                
                <span className="tech-item">npm</span>                
                <span className="tech-item">RESTful API</span>
                <span className="tech-item">nodemon</span>
                <span className="tech-item">concurrently</span>
                <span className="tech-item">Testing Libraries</span>
              </div>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>🔧 Technical Features</h2>
          <div className="technical-features">
            <div className="tech-feature">
              <h4>Authentication & Security</h4>
              <p>JWT-based authentication with role-based access control, secure password handling, and session management.</p>
            </div>
            <div className="tech-feature">
              <h4>Content Moderation</h4>
              <p>Custom bad words filtering system for reviews, comments, and forum posts to maintain community standards.</p>
            </div>
            <div className="tech-feature">
              <h4>File Support</h4>
              <p>Direct browser viewing for PDF files and paginated reading for text files with chapter splitting.</p>
            </div>
            <div className="tech-feature">
              <h4>Database Design</h4>
              <p>MongoDB with Mongoose ODM for efficient data modeling and relationship management.</p>
            </div>
            <div className="tech-feature">
              <h4>API Architecture</h4>
              <p>RESTful API design with proper error handling, authentication middleware, and file serving capabilities.</p>
            </div>
            <div className="tech-feature">
              <h4>Responsive Design</h4>
              <p>Mobile-first approach with smooth animations, transitions, and cross-device compatibility.</p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>📈 Performance & Scalability</h2>
          <div className="performance-features">
            <div className="perf-feature">
              <h4>Fast Loading</h4>
              <p>Optimized React components and efficient data fetching for quick page loads.</p>
            </div>
            <div className="perf-feature">
              <h4>Scalable Architecture</h4>
              <p>Modular code structure with separate frontend and backend for easy scaling and maintenance.</p>
            </div>
            <div className="perf-feature">
              <h4>Data Persistence</h4>
              <p>MongoDB for reliable data storage with automatic backups and recovery.</p>
            </div>
            <div className="perf-feature">
              <h4>Real-time Updates</h4>
              <p>Dynamic content updates without page refreshes for seamless user experience.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
} 