# Hospital Management System (HMS) - Frontend Documentation

## Overview

A comprehensive Hospital Management System ERP admin panel built with React, TypeScript, and Tailwind CSS. This frontend application provides a complete interface for managing all aspects of hospital operations.

---

## Technology Stack

| Technology | Purpose |
|------------|---------|
| **React 18** | UI Framework |
| **TypeScript** | Type Safety |
| **Vite** | Build Tool & Dev Server |
| **Tailwind CSS** | Styling |
| **shadcn/ui** | UI Component Library |
| **React Router DOM** | Client-side Routing |
| **React Query** | Server State Management |
| **Recharts** | Data Visualization |
| **Lucide React** | Icon Library |
| **Sonner** | Toast Notifications |

---

## Design System

### Color Palette

The application uses a medical/healthcare-themed color palette:

| Token | Description |
|-------|-------------|
| `--primary` | Teal/Cyan - Main brand color |
| `--secondary` | Soft teal background |
| `--accent` | Vibrant cyan for highlights |
| `--medical-teal` | Primary medical theme |
| `--medical-blue` | Secondary medical theme |
| `--medical-green` | Success/positive states |
| `--medical-purple` | Accent color |
| `--medical-orange` | Warning states |
| `--medical-red` | Error/critical states |

### Typography

- **Font Family**: Outfit (Google Fonts)
- **Weights**: 300 (light), 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

### Custom Components

- `glass-card` - Frosted glass effect cards
- `stat-card` - Dashboard statistic cards with hover effects
- `gradient-primary` - Gradient backgrounds
- `sidebar-gradient` - Sidebar specific gradient

---

## Application Structure

```
src/
├── components/
│   ├── dashboard/           # Dashboard-specific components
│   │   ├── BedOccupancy.tsx
│   │   ├── DepartmentDistribution.tsx
│   │   ├── PatientOverviewChart.tsx
│   │   ├── RecentAppointments.tsx
│   │   └── StatCard.tsx
│   ├── forms/               # CRUD form dialogs
│   │   ├── AppointmentFormDialog.tsx
│   │   ├── BillingFormDialog.tsx
│   │   ├── DeleteConfirmDialog.tsx
│   │   ├── DoctorFormDialog.tsx
│   │   ├── LabTestFormDialog.tsx
│   │   ├── PatientFormDialog.tsx
│   │   └── PharmacyFormDialog.tsx
│   ├── layout/              # Layout components
│   │   ├── AdminHeader.tsx
│   │   ├── AdminLayout.tsx
│   │   └── AdminSidebar.tsx
│   └── ui/                  # shadcn/ui components
├── pages/                   # Route pages
│   ├── Appointments.tsx
│   ├── Billing.tsx
│   ├── Dashboard.tsx
│   ├── Doctors.tsx
│   ├── LabTests.tsx
│   ├── Patients.tsx
│   ├── Pharmacy.tsx
│   ├── Rooms.tsx
│   └── Settings.tsx
├── hooks/                   # Custom React hooks
└── lib/                     # Utility functions
```

---

## Modules & Features

### 1. Dashboard (`/`)

The main overview page displaying key hospital metrics:

| Component | Description |
|-----------|-------------|
| **Stat Cards** | Total Patients, Today's Appointments, Available Beds, Pending Bills |
| **Patient Overview Chart** | Area chart showing patient trends (new vs discharged) |
| **Department Distribution** | Pie chart showing patient distribution across departments |
| **Recent Appointments** | List of today's scheduled appointments |
| **Bed Occupancy** | Visual representation of bed availability by type |

---

### 2. Patient Management (`/patients`)

Complete patient record management system.

**Features:**
- ✅ View all patients in a searchable table
- ✅ Search by name, ID, or contact
- ✅ Filter by status (All, Active, Discharged, Critical)
- ✅ Add new patients
- ✅ Edit existing patient records
- ✅ Delete patients with confirmation

**Patient Data Fields:**
| Field | Type | Description |
|-------|------|-------------|
| ID | Auto-generated | Unique patient identifier (P-XXXX) |
| Name | Text | Full name |
| Age | Number | Patient age |
| Gender | Select | Male/Female/Other |
| Contact | Text | Phone number |
| Email | Email | Email address |
| Blood Group | Select | A+, A-, B+, B-, AB+, AB-, O+, O- |
| Status | Select | Active/Discharged/Critical |
| Admission Date | Date | Date of admission |
| Address | Textarea | Full address |

---

### 3. Doctor Management (`/doctors`)

Staff and physician directory management.

**Features:**
- ✅ View all doctors in a searchable table
- ✅ Search by name, ID, or specialization
- ✅ Filter by department
- ✅ Add new doctors
- ✅ Edit doctor profiles
- ✅ Delete doctors with confirmation

**Doctor Data Fields:**
| Field | Type | Description |
|-------|------|-------------|
| ID | Auto-generated | Unique doctor identifier (D-XXXX) |
| Name | Text | Full name |
| Specialization | Text | Medical specialization |
| Department | Select | Cardiology, Neurology, Orthopedics, etc. |
| Phone | Text | Contact number |
| Email | Email | Email address |
| Status | Select | Active/On Leave/Unavailable |
| Experience | Number | Years of experience |
| Qualification | Text | Medical qualifications |
| Consultation Fee | Number | Fee per consultation |

---

### 4. Appointments (`/appointments`)

Scheduling and appointment management.

**Features:**
- ✅ View all appointments in a table
- ✅ Search by patient name, doctor, or ID
- ✅ Filter by status (All, Scheduled, Completed, Cancelled, In Progress)
- ✅ Schedule new appointments
- ✅ Edit appointment details
- ✅ Cancel/delete appointments

**Appointment Data Fields:**
| Field | Type | Description |
|-------|------|-------------|
| ID | Auto-generated | Unique appointment ID (APT-XXXX) |
| Patient Name | Text | Patient's full name |
| Doctor Name | Text | Assigned doctor |
| Department | Select | Medical department |
| Date | Date | Appointment date |
| Time | Time | Appointment time |
| Status | Select | Scheduled/Completed/Cancelled/In Progress |
| Type | Select | Consultation/Follow-up/Emergency/Surgery |
| Notes | Textarea | Additional notes |

---

### 5. Pharmacy & Inventory (`/pharmacy`)

Medicine and inventory management system.

**Features:**
- ✅ View all medicines in inventory
- ✅ Search by name, ID, or manufacturer
- ✅ Filter by category
- ✅ Track stock levels with low stock alerts
- ✅ Monitor expiring medicines
- ✅ Add new medicines
- ✅ Edit medicine details
- ✅ Delete medicines

**Dashboard Stats:**
- Total Items in inventory
- Low Stock items (< 100 units)
- Expiring Soon (within 30 days)

**Medicine Data Fields:**
| Field | Type | Description |
|-------|------|-------------|
| ID | Auto-generated | Unique medicine ID (MED-XXXX) |
| Name | Text | Medicine name |
| Category | Select | Antibiotics, Painkillers, Vitamins, etc. |
| Manufacturer | Text | Manufacturing company |
| Stock | Number | Current stock quantity |
| Unit Price | Number | Price per unit |
| Expiry Date | Date | Expiration date |
| Batch Number | Text | Batch identifier |
| Description | Textarea | Medicine description |

---

### 6. Lab Tests (`/lab-tests`)

Laboratory test management and tracking.

**Features:**
- ✅ View all lab tests
- ✅ Search by patient name, test ID, or type
- ✅ Filter by status (All, Pending, In Progress, Completed, Cancelled)
- ✅ Order new tests
- ✅ Edit test details
- ✅ Delete tests

**Lab Test Data Fields:**
| Field | Type | Description |
|-------|------|-------------|
| ID | Auto-generated | Unique test ID (LAB-XXXX) |
| Patient Name | Text | Patient's name |
| Test Type | Select | Blood Test, Urine Test, X-Ray, MRI, etc. |
| Ordered By | Text | Requesting doctor |
| Status | Select | Pending/In Progress/Completed/Cancelled |
| Priority | Select | Normal/Urgent/Critical |
| Ordered Date | Date | Date test was ordered |
| Result Date | Date | Expected/actual result date |
| Notes | Textarea | Additional notes |

---

### 7. Billing (`/billing`)

Financial management and invoice tracking.

**Features:**
- ✅ View all bills and invoices
- ✅ Search by patient name, bill ID, or type
- ✅ Filter by status (All, Paid, Pending, Overdue, Partially Paid)
- ✅ Track revenue metrics
- ✅ Create new bills
- ✅ Edit bill details
- ✅ Delete bills

**Dashboard Stats:**
- Total Revenue
- Pending Amount
- Overdue Amount

**Billing Data Fields:**
| Field | Type | Description |
|-------|------|-------------|
| ID | Auto-generated | Unique bill ID (BILL-XXXX) |
| Patient Name | Text | Patient's name |
| Service Type | Select | Consultation, Surgery, Lab Tests, etc. |
| Amount | Number | Bill amount |
| Status | Select | Paid/Pending/Overdue/Partially Paid |
| Payment Method | Select | Cash/Card/Insurance/UPI/Bank Transfer |
| Date | Date | Bill date |
| Due Date | Date | Payment due date |
| Insurance Provider | Text | Insurance company (if applicable) |
| Notes | Textarea | Additional notes |

---

### 8. Rooms & Beds (`/rooms`)

Room and bed allocation management.

**Features:**
- ✅ Visual room/bed grid view
- ✅ Real-time bed availability tracking
- ✅ Filter by floor, room type, or status
- ✅ Search rooms by number or patient name
- ✅ Color-coded status indicators

**Dashboard Stats:**
- Total Beds
- Occupied Beds
- Available Beds

**Bed Status Types:**
| Status | Color | Description |
|--------|-------|-------------|
| Available | Green | Bed is free |
| Occupied | Red | Bed is in use |
| Maintenance | Yellow | Under maintenance |
| Reserved | Blue | Reserved for incoming patient |

**Room Types:**
- General Ward
- ICU
- Private Room
- Semi-Private
- Emergency

---

### 9. Settings (`/settings`)

System configuration and preferences.

**Tabs:**

| Tab | Features |
|-----|----------|
| **General** | Hospital name, address, contact, logo, timezone, date format |
| **Notifications** | Email, SMS, push notification preferences |
| **Security** | Password policy, 2FA, session timeout, login attempts |
| **Database** | Backup settings, auto-backup, retention period |
| **Users** | User management placeholder |
| **Integrations** | Third-party integrations placeholder |

---

## Routing Configuration

| Path | Component | Description |
|------|-----------|-------------|
| `/` | Dashboard | Main dashboard |
| `/patients` | Patients | Patient management |
| `/doctors` | Doctors | Doctor management |
| `/appointments` | Appointments | Appointment scheduling |
| `/pharmacy` | Pharmacy | Inventory management |
| `/lab-tests` | LabTests | Lab test tracking |
| `/billing` | Billing | Financial management |
| `/rooms` | Rooms | Room/bed management |
| `/settings` | Settings | System settings |
| `*` | NotFound | 404 page |

---

## UI Components Used

### From shadcn/ui:
- Button, Card, Dialog, Table
- Input, Select, Textarea
- Badge, Avatar, Progress
- Tabs, Dropdown Menu
- Toast (via Sonner)
- Scroll Area, Separator
- Calendar, Popover

### Custom Components:
- `AdminLayout` - Main layout wrapper
- `AdminSidebar` - Collapsible navigation
- `AdminHeader` - Top header with search
- `StatCard` - Dashboard statistics
- `*FormDialog` - CRUD form dialogs
- `DeleteConfirmDialog` - Deletion confirmation

---

## State Management

Currently, all data is managed using **React local state** (`useState`). Data persists only during the session and resets on page refresh.

### Data Flow:
1. Initial mock data loaded on component mount
2. CRUD operations update local state
3. Toast notifications confirm actions
4. Changes are immediately reflected in UI

---

## Future Enhancements

### Recommended Next Steps:

1. **Backend Integration**
   - Connect to MichuTech backend API for persistent data storage
   - Implement real API calls for CRUD operations
   - Add user authentication

2. **Additional Features**
   - Patient medical history/EHR
   - Appointment calendar view
   - Report generation (PDF)
   - Dashboard date range filters
   - Role-based access control

3. **UI Improvements**
   - Dark mode toggle
   - Print-friendly views
   - Export to CSV/Excel
   - Bulk operations

4. **Validation**
   - Form validation with Zod
   - Input sanitization
   - Error boundary implementation

---

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

---

*Last Updated: December 2024*
