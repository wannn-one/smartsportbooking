# 📊 SSB Database Diagrams

Visual database schema diagrams for the Sports Booking System (SSB), organized by functional modules.

## 🎯 How to Use

1. **Visit [dbdiagram.io](https://dbdiagram.io/d)**
2. **Copy & paste** the content of any `.dbml` file
3. **Visualize** the database relationships
4. **Export** diagrams as PNG/PDF for documentation

## 📋 Diagram Modules

### 1. 👤 [User Management](01-user-management.dbml)
**Focus:** User profiles and push notification tokens
- User authentication and roles (USER/ADMIN)
- FCM push notification token management
- User analytics tracking
- Row Level Security (RLS) implementation

**Key Tables:** `users`, `push_tokens`

---

### 2. 🏢 [Location & Facilities](02-location-facilities.dbml)
**Focus:** Sports venues and facility management
- Sports facility locations (Larkin, Senai Saleng)
- Badminton courts with real-time availability
- Boxing classes with live participant tracking
- Revenue and usage analytics

**Key Tables:** `locations`, `courts`, `court_timeslots`, `boxing_classes`, `class_schedules`

---

### 3. 📅 [Booking System](03-booking-system.dbml)
**Focus:** Reservation and booking management
- Main booking entity with calendar integration
- Court bookings (badminton timeslots)
- Class bookings (boxing sessions)
- Recurring booking patterns
- Analytics and revenue tracking

**Key Tables:** `bookings`, `court_bookings`, `class_bookings`, `recurring_bookings`

---

### 4. 🏆 [Tournament System](04-tournament-system.dbml)
**Focus:** Tournament and competition management
- Tournament management with brackets
- Participant registration system
- Match scheduling and results
- Entry fees and prize pools
- Tournament standings

**Key Tables:** `tournaments`, `tournament_registrations`, `tournament_matches`

---

### 5. 💬 [Communication](05-communication.dbml)
**Focus:** Notifications and community features
- In-app and push notifications with FCM
- Community forum with posts and comments
- Social interactions (likes, nested comments)
- Review and rating system
- Multi-platform notification support

**Key Tables:** `notifications`, `community_posts`, `post_likes`, `post_comments`, `reviews`

## 🔗 Cross-Module Relationships

The diagrams show **external references** to maintain clarity while showing how modules connect:

```
User Management ←→ All other modules (user_id references)
Location & Facilities ←→ Booking System (court/class references)
Booking System ←→ Communication (booking notifications)
Tournament System ←→ Communication (tournament updates)
```

## 🎨 Visual Features

Each diagram includes:
- ✅ **Complete table definitions** with all fields
- ✅ **Relationship lines** showing foreign keys
- ✅ **Indexes** for performance optimization
- ✅ **Constraints** and data validation rules
- ✅ **Detailed notes** explaining business logic
- ✅ **Color coding** by table groups

## 📖 Documentation Benefits

- **👥 Team Collaboration:** Share visual schemas with developers
- **📋 Requirements Validation:** Verify data model against business needs
- **🔍 Code Reviews:** Reference during database-related code reviews
- **📚 Onboarding:** Help new team members understand the system
- **🎯 Architecture Decisions:** Document database design choices

## 🚀 Database Features Highlighted

- **🔒 Row Level Security (RLS)** - User data isolation
- **📊 Analytics Integration** - Built-in counters and metrics
- **⚡ Real-time Updates** - Live availability and participant tracking
- **🔔 Notification System** - FCM push notifications
- **📱 Multi-platform Support** - Web, iOS, Android
- **🎯 Performance Optimization** - Strategic indexing
- **🔄 Automated Triggers** - Business logic in database

## 💡 Tips for Best Visualization

1. **Start with User Management** to understand the foundation
2. **Follow the data flow:** User → Location → Booking → Communication
3. **Focus on relationships** between modules
4. **Use zoom** to see detailed field information
5. **Export diagrams** for team documentation

---

**🎯 Each diagram is self-contained but designed to work together as a complete system.**
