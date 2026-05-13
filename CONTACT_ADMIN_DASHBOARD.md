# Contact Inquiries Admin Dashboard

## ✅ Implementation Complete

A fully functional admin dashboard for managing contact form submissions has been implemented following the repository pattern and CLAUDE.md architecture.

---

## 📍 Access

**URL**: `/admin/contact-inquiries`
**Required Role**: Admin
**Authentication**: JWT (via getAuthHeaders())

---

## 🎯 Features

### 1. **Inquiry List View**
- View all contact form submissions
- Filter by status (new, in_progress, responded, closed)
- Sort by submission date (newest first)
- Display key information: name, email, phone, address, message
- Visual status badges with color coding
- Responsive card layout

### 2. **Status Management**
- **New**: Fresh submissions awaiting review
- **In Progress**: Currently being handled
- **Responded**: Contacted and resolved
- **Closed**: Archived/completed inquiries

### 3. **Contact Information Display**
- Full name with timestamp
- Email address (if provided)
- Phone number (if provided)
- Complete mailing address
- Preferred contact method (phone/email/text)
- Best time to contact
- Message content (with preview)

### 4. **Quick Actions** (UI Ready - Backend Connected)
- View full details
- Mark as In Progress
- Mark as Responded
- Update status
- Delete inquiry

---

## 📁 File Structure

```
src/features/contact/
├── types/index.ts                           # Extended with admin types
├── data/
│   ├── repo.interface.ts                    # Added admin methods
│   ├── repo.mock.ts                         # Mock admin data (3 samples)
│   ├── repo.django.ts                       # Django API admin methods
│   └── repo.current.ts                      # Implementation switcher
└── pages/
    └── admin/
        └── ContactInquiriesPage.tsx         # Admin dashboard page
```

---

## 🔌 Backend API Endpoints

All admin endpoints require JWT authentication.

### 1. **GET /api/contact/inquiries/**
Fetch all inquiries with optional filters.

**Query Parameters**:
- `status` (optional): Filter by status
- `preferred_contact_method` (optional): Filter by contact method

**Response**:
```json
[
  {
    "id": "uuid",
    "full_name": "John Doe",
    "email": "john@example.com",
    "phone": "(555) 123-4567",
    "full_address": "123 Main St, Kansas City, MO 64101",
    "preferred_contact_method": "email",
    "best_time_to_contact": "morning",
    "message": "I would like more information...",
    "status": "new",
    "contacted_by_name": null,
    "contacted_at": null,
    "created_at": "2025-10-14T10:30:00Z"
  }
]
```

### 2. **GET /api/contact/inquiries/{id}/**
Get detailed information for a specific inquiry.

**Response**:
```json
{
  "id": "uuid",
  "person": {
    "id": "uuid",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "phone": "(555) 123-4567",
    "date_of_birth": null,
    "gender": "male"
  },
  "address": {
    "id": "uuid",
    "address_type": "persons_address",
    "street": "123 Main St",
    "line_2": "Apt 4B",
    "city": "Kansas City",
    "state": "MO",
    "zip": "64101",
    "country": "USA"
  },
  "preferred_contact_method": "email",
  "best_time_to_contact": "morning",
  "message": "I would like more information about your programs.",
  "status": "new",
  "consent_given": true,
  "captcha_verified": false,
  "notes": null,
  "contacted_by": null,
  "contacted_by_name": null,
  "contacted_at": null,
  "created_at": "2025-10-14T10:30:00Z",
  "updated_at": "2025-10-14T10:30:00Z"
}
```

### 3. **PATCH /api/contact/inquiries/{id}/update/**
Update inquiry fields (partial update supported).

**Request Body**:
```json
{
  "status": "in_progress",
  "notes": "Called and left voicemail"
}
```

### 4. **POST /api/contact/inquiries/{id}/respond/**
Mark inquiry as responded (automatically sets status, contacted_by, contacted_at).

**Request Body**:
```json
{
  "notes": "Provided information about volunteer programs. Sent follow-up email."
}
```

### 5. **DELETE /api/contact/inquiries/{id}/delete/**
Delete inquiry and associated person/address records (CASCADE).

---

## 🧪 Testing Instructions

### **Test with Mock Data**

```bash
export VITE_USE_MOCK=true
npm run dev

# Login as admin
# Navigate to http://localhost:8080/admin/contact-inquiries
```

**Expected**:
- 3 mock inquiries displayed
- Status filter works
- Refresh button works
- 800ms simulated delay

---

### **Test with Django Backend**

```bash
# Ensure backend is running
docker-compose up -d

export VITE_USE_MOCK=false
npm run dev

# Login as admin
# Navigate to http://localhost:8080/admin/contact-inquiries
```

**Expected**:
- Real inquiries from database
- Filter by status works
- JWT authentication required
- Error handling for failed requests

---

## 🎨 UI Components Used

- `Card`: Inquiry container
- `Badge`: Status indicators
- `Select`: Status filter dropdown
- `Button`: Actions and refresh
- `Loader2`: Loading spinner
- Icons: `Mail`, `Phone`, `MapPin`, `Clock`, `RefreshCw`, `MessageSquare`

---

## 🚀 Navigation

### Admin Dashboard Sidebar
**Location**: Admin Dashboard → Contact Inquiries
**Icon**: MessageSquare (💬)
**Route**: `/admin/contact-inquiries`

The navigation item has been added to the admin sidebar between "Newsletter" and "User Management".

---

## 📊 Status Badge Colors

| Status | Color | Description |
|--------|-------|-------------|
| **new** | Blue | Fresh submission |
| **in_progress** | Yellow | Currently being handled |
| **responded** | Green | Contacted and resolved |
| **closed** | Gray | Archived/completed |

---

## 🔒 Security

- ✅ Admin role required
- ✅ JWT authentication on all admin endpoints
- ✅ Protected routes via `<ProtectedRoute requiredRole="admin">`
- ✅ Backend validates permissions
- ✅ Public submission endpoint remains unauthenticated

---

## 📈 Future Enhancements

1. **Detail Modal**: Full inquiry view with all fields
2. **Bulk Actions**: Mark multiple inquiries at once
3. **Search**: Search by name, email, phone, message
4. **Export**: Download inquiries as CSV/Excel
5. **Email Integration**: Send responses directly from dashboard
6. **Notes History**: Track all notes and status changes
7. **Assignment**: Assign inquiries to specific staff members
8. **SLA Tracking**: Monitor response times
9. **Automated Responses**: Send automatic acknowledgment emails
10. **Analytics**: Dashboard showing inquiry trends and metrics

---

## 🐛 Troubleshooting

### Issue: "Failed to load inquiries"

**Solution**:
1. Check JWT token is valid: Check localStorage → `access_token`
2. Verify backend is running: `docker ps | grep kcdc-backend`
3. Check backend logs: `docker logs kcdc-backend`
4. Verify user has admin role

### Issue: Empty list but inquiries exist

**Solution**:
1. Check status filter - clear filter to see all
2. Check backend endpoint: `curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8001/api/contact/inquiries/`
3. Verify inquiries exist in database

### Issue: Mock data not showing

**Solution**:
1. Verify `VITE_USE_MOCK=true` in .env or terminal
2. Check browser console for "Mock: Fetching inquiries"
3. Clear browser cache and refresh

---

## 📚 Related Files

- [CONTACT_FORM_IMPLEMENTATION.md](CONTACT_FORM_IMPLEMENTATION.md) - Public contact form docs
- [backend/apps/contact/views.py](backend/apps/contact/views.py) - Admin API endpoints
- [src/features/contact/data/repo.django.ts](src/features/contact/data/repo.django.ts) - Django repository
- [src/features/contact/data/repo.mock.ts](src/features/contact/data/repo.mock.ts) - Mock repository with sample data
- [src/app/router.tsx](src/app/router.tsx#L130) - Admin route configuration

---

## ✅ Summary

The Contact Inquiries Admin Dashboard is **fully functional** and ready for use:

- ✅ Repository pattern implemented
- ✅ Mock data with 3 sample inquiries
- ✅ Django API endpoints connected
- ✅ JWT authentication
- ✅ Status filtering
- ✅ Responsive UI with cards and badges
- ✅ Admin navigation added
- ✅ Protected admin route
- ✅ Error handling
- ✅ Loading states

**Ready for production!** 🚀
