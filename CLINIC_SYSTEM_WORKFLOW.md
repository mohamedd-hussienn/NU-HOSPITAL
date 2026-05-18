# 🏥 DENTAL CLINIC MANAGEMENT SYSTEM - COMPLETE WORKFLOW & USE CASES

## Table of Contents
1. [System Overview](#system-overview)
2. [Core Actors & Roles](#core-actors--roles)
3. [Main Workflows & Use Cases](#main-workflows--use-cases)
4. [System Functions by Feature](#system-functions-by-feature)
5. [Data Flow Diagrams](#data-flow-diagrams)
6. [Authentication & Authorization](#authentication--authorization)

---

## System Overview

**Dental Clinic Management System** is a comprehensive healthcare solution for managing patient care, appointments, medical records, diagnostic tests, prescriptions, and billing.

### System Architecture
```
Frontend (React/Vite)
        ↓
    API Gateway (JWT Auth)
        ↓
Backend (Django REST)
├── Patients App (Demographics)
├── Clinic App (Appointments, EMR, Treatments, Prescriptions)
├── Lab App (Diagnostic Tests)
├── Payments App (Invoicing)
└── Authentication App (Users, Roles)
        ↓
    Database (SQLite/PostgreSQL)
```

### Key Features
✅ Appointment Scheduling & Management  
✅ Electronic Medical Records (EMR)  
✅ Treatment Documentation  
✅ Prescription Management  
✅ Laboratory Test Ordering & Results  
✅ Invoice & Payment Tracking  
✅ Role-Based Access Control  
✅ Audit Trail & Clinical Events Logging  

---

## Core Actors & Roles

### 1. **Patient** 
- Self-registers or registered by clinic staff
- Books appointments
- Views personal medical records
- Receives prescriptions
- Reviews lab results
- Pays invoices
- **Access Level**: Own records only

### 2. **Doctor (Dentist)**
- Manages appointments and schedules
- Creates/updates treatment records
- Issues prescriptions
- Orders diagnostic tests (lab requests)
- Updates patient EMR
- Signs treatment records
- **Access Level**: Own appointments & their patients' records

### 3. **Lab Technician**
- Accepts lab requests from doctors
- Performs tests
- Enters test results and reports
- Uploads test images/reports
- Verifies final results
- **Access Level**: All lab-related records

### 4. **Pharmacist**
- Manages prescription fulfillment
- Tracks medication dispensing
- Communicates refill requests
- **Access Level**: All prescriptions (currently disabled)

### 5. **Admin**
- Manages user accounts and roles
- Creates doctor profiles
- System configuration
- Generates reports
- Overrides records if needed
- **Access Level**: Full system access

---

## Main Workflows & Use Cases

### 📋 WORKFLOW 1: PATIENT REGISTRATION & ONBOARDING

#### Use Case 1.1: Self-Registration by Patient
**Actor**: Patient  
**Preconditions**: Patient has internet access, not already registered  
**Flow**:
1. Patient navigates to `/register`
2. Fills registration form:
   - Email, password
   - First name, last name
   - Date of birth
   - Sex, Blood type
   - Phone, Address
   - Emergency contact info
   - Insurance details
3. System validates:
   - Email uniqueness
   - Password strength
   - Required fields
4. User account created with role = "patient"
5. Patient profile created with status "active"
6. System sends verification email (if configured)
7. Patient can now login
**Outcome**: Patient account created, can access patient dashboard

#### Use Case 1.2: Registration by Admin/Doctor
**Actor**: Admin/Doctor  
**Flow**:
1. Admin/Doctor accesses `/admin/users` → "Create Patient"
2. Fills form:
   - Email, username, password
   - Patient demographics
   - Insurance info
3. System validates uniqueness
4. Creates User with role = "patient"
5. Creates Patient profile
6. Admin sends login credentials to patient
**Outcome**: Patient registered by clinic staff, ready to book appointments

---

### 📅 WORKFLOW 2: APPOINTMENT MANAGEMENT

#### Use Case 2.1: Patient Books Appointment
**Actor**: Patient  
**Preconditions**: 
- Patient is logged in
- At least one doctor exists in the system
- Doctor has available time slots

**Flow**:
1. Patient navigates to `/patient/appointments`
2. Clicks "Book appointment"
3. Form displays:
   - **Specialty dropdown** → fetches unique dental specialties from registered doctors
   - **Doctor dropdown** → filters by selected specialty
   - **Date/Time picker** → datetime-local input
   - **Reason field** → chief complaint/reason for visit
4. Patient selects:
   - Example: "Orthodontics" specialty → shows "Dr. James Smith"
   - Date: 2026-05-25 at 14:30
   - Reason: "Teeth alignment consultation"
5. Form validates (all required fields filled)
6. System submits appointment request
7. Backend (ClinicService.book_appointment):
   - Validates doctor exists
   - Checks availability (no overlapping appointments)
   - Creates Appointment record
   - Status = "Scheduled"
   - booked_by = current user
   - scheduled_end = scheduled_start + 30 minutes
8. System invalidates appointments cache
9. Form resets, specialty dropdown clears
10. Appointment appears in "My appointments" table
11. Frontend shows success message
**Outcome**: Appointment created with status "Scheduled"

#### Use Case 2.2: Doctor Updates Appointment Status
**Actor**: Doctor  
**Flow**:
1. Doctor views appointment in schedule
2. Actions:
   - **Check In**: Status → "Checked In" (when patient arrives)
   - **Complete**: Status → "Completed" (after treatment)
   - **Cancel**: Status → "Cancelled" (if needed)
3. System creates clinical event entry in EMR
4. Appointment history updated
**Outcome**: Appointment status tracked through visit lifecycle

#### Use Case 2.3: Doctor Views Patient Appointment History
**Actor**: Doctor  
**Flow**:
1. Doctor navigates to `/doctor/patients` → select patient
2. Views: All past and future appointments
3. Can access treatment records for each appointment
**Outcome**: Doctor has full appointment history for continuity of care

---

### 🏥 WORKFLOW 3: PATIENT CARE DELIVERY & TREATMENT

#### Use Case 3.1: Doctor Creates Treatment Record After Visit
**Actor**: Doctor  
**Preconditions**: 
- Appointment exists and is "Checked In"
- Patient EMR exists

**Flow**:
1. After seeing patient, doctor navigates to `/doctor/treatments`
2. Clicks "Create Treatment Record"
3. Form auto-fills:
   - Patient name (from appointment)
   - Doctor name
   - Visit date/time
4. Doctor enters:
   - **Chief Complaint** (e.g., "Pain in lower left molar")
   - **Symptoms** (e.g., "Sharp pain when chewing")
   - **Diagnosis Summary** (e.g., "Cavitated caries tooth #36")
   - **Diagnosis Codes** (ICD-10 codes as JSON list)
   - **Procedures Performed** (e.g., "Restoration - Class II amalgam")
   - **Vitals** (stored as JSON):
     ```json
     {
       "pulse": 78,
       "blood_pressure": "120/80",
       "temperature": 98.6
     }
     ```
   - **Doctor Notes** (clinical observations)
   - **Treatment Plan** (next steps)
   - **Follow-up Required**: Yes/No
   - **Follow-up Date** (if yes)
5. Doctor saves as "Draft"
6. Reviews and makes final edits
7. Doctor clicks "Sign Treatment Record"
8. System records:
   - Status → "Signed"
   - signed_at = current timestamp
   - Treatment is now immutable (locked)
9. System creates EMRClinicalEvent:
   - event_type = "emr_update"
   - title = "Treatment record signed"
   - recorded_by = doctor
10. EMR is updated with latest treatment info
**Outcome**: Treatment record created, signed, and logged in EMR

#### Use Case 3.2: Update Patient EMR with Medical History
**Actor**: Doctor  
**Flow**:
1. Doctor navigates to patient's EMR
2. Updates:
   - **Chronic Diseases** (e.g., "Diabetes", "Hypertension")
   - **Allergies** (e.g., "Penicillin", "Latex")
   - **Ongoing Conditions** (e.g., "Gingivitis")
   - **Medical History** (heart disease, surgeries, etc.)
   - **Medications** (current medications patient is taking)
   - **Immunizations** (tetanus, etc.)
   - **Risk Factors** (smoking, poor oral hygiene, etc.)
3. System records:
   - updated_by = doctor
   - updated_at = current timestamp
   - Creates clinical event in EMR for audit trail
4. Primary physician can be assigned
**Outcome**: EMR reflects patient's complete medical profile

#### Use Case 3.3: Patient Views Their EMR
**Actor**: Patient  
**Flow**:
1. Patient navigates to `/patient/emr`
2. Views read-only display of:
   - Chronic diseases
   - Allergies
   - Medical history
   - Current medications
   - Immunization records
   - Last review date
3. Cannot edit (read-only for patients)
**Outcome**: Patient has visibility into their medical record

---

### 💊 WORKFLOW 4: PRESCRIPTION MANAGEMENT

#### Use Case 4.1: Doctor Issues Prescription During/After Treatment
**Actor**: Doctor  
**Preconditions**: 
- Treatment record exists and is signed
- Patient is active

**Flow**:
1. Doctor navigates to `/doctor/prescriptions` → "New Prescription"
2. Form displays:
   - **Treatment Record** (auto-selected from current treatment)
   - **Patient** (auto-filled)
   - **Doctor** (auto-filled)
   - **Diagnosis Context** (why prescription is needed)
   - **Status** (defaults to "Draft")
3. Doctor adds medications (can add multiple):
   - For each medication:
     - **Medication Name** (e.g., "Amoxicillin")
     - **Generic Name** (e.g., "Amoxicillin trihydrate")
     - **Strength** (e.g., "500mg")
     - **Dosage** (e.g., "1 tablet")
     - **Route** (e.g., "Oral")
     - **Frequency** (e.g., "Three times daily")
     - **Duration** (e.g., "7 days")
     - **Quantity** (e.g., "21 tablets")
     - **Refills** (e.g., "0")
     - **Instructions** (e.g., "Take with food")
     - **Substitution Allowed** (generic allowed or not)
4. Doctor clicks "Issue Prescription"
5. System records:
   - Status → "Issued"
   - issued_at = current timestamp
6. Prescription stored with all items
7. Patient receives notification
8. Prescription appears in patient's `/patient/prescriptions`
**Outcome**: Prescription issued and patient can view/fulfill

#### Use Case 4.2: Patient Views Active Prescriptions
**Actor**: Patient  
**Flow**:
1. Patient navigates to `/patient/prescriptions`
2. Sees all prescriptions:
   - Doctor name
   - Issue date
   - Medications with details
   - Refills available
   - Status
3. Can view full prescription details
**Outcome**: Patient has access to active medication orders

#### Use Case 4.3: Prescription Fulfillment Workflow
**Actor**: Pharmacist (currently disabled)  
**Flow**:
1. Prescription status transitions:
   - Draft → Issued → Partially Fulfilled → Fulfilled → Can be Cancelled
2. Pharmacist marks items as fulfilled
3. Tracks refills remaining
**Outcome**: Medication dispensing tracked

---

### 🔬 WORKFLOW 5: LABORATORY TESTING

#### Use Case 5.1: Doctor Orders Diagnostic Tests
**Actor**: Doctor  
**Preconditions**: 
- Patient is registered
- At least one lab test type is available

**Flow**:
1. Doctor navigates to `/doctor/lab-requests` → "New Lab Request"
2. Form displays:
   - **Patient** (select from dropdown)
   - **Priority** (Routine / Urgent / STAT)
   - **Diagnosis Context** (why test is needed)
   - **Clinical Notes** (additional details)
3. Doctor adds test requests (can order multiple tests):
   - **Test Type**: 
     - Blood Test
     - Urine Test
     - X-Ray
     - CT Scan
     - MRI
     - Ultrasound
     - Pathology
     - Other
   - **Test Name** (e.g., "Complete Blood Count")
   - **Test Code** (e.g., "CBC")
   - **Specimen Type** (e.g., "Venous Blood")
   - **Body Site** (e.g., "Left arm")
   - **Instructions** (e.g., "Fasting required")
4. Doctor submits request
5. System creates LabRequest:
   - Status = "Requested"
   - requested_at = current timestamp
   - Creates LabRequestTest entries for each test
   - Tests initially in "Pending" status
6. Lab technician is notified
**Outcome**: Lab request created, waiting for lab to accept

#### Use Case 5.2: Lab Technician Accepts & Starts Tests
**Actor**: Lab Technician  
**Flow**:
1. Lab tech navigates to `/lab/requests`
2. Views all "Requested" orders
3. Selects a request
4. Reviews:
   - Patient info
   - Test orders
   - Clinical context
5. Clicks "Accept Request"
6. System records:
   - Status → "Accepted"
   - accepted_at = current timestamp
7. Lab tech can now "Start Testing"
8. System updates:
   - LabRequest status → "In Progress"
   - LabRequestTest items → "In Progress"
**Outcome**: Tests officially started, results can now be entered

#### Use Case 5.3: Lab Technician Enters Test Results
**Actor**: Lab Technician  
**Preconditions**: 
- Lab request is "In Progress"
- Tests have been performed

**Flow**:
1. Lab tech navigates to results entry
2. Selects completed test
3. Enters result data:
   - **Result Title** (e.g., "Complete Blood Count Results")
   - **Summary** (brief interpretation)
   - **Detailed Report** (full clinical report)
   - **Abnormal Flag** (if any values out of range)
   - **Report File** (PDF upload)
   - **Image File** (X-ray/scan images upload)
4. Status = "Preliminary" (awaiting verification)
5. Lab tech submits
6. Second technician/manager verifies results
7. Verification clicks "Verify & Release"
8. System records:
   - Status → "Final"
   - released_at = current timestamp
   - verified_by = verifying technician
9. LabRequest status → "Result Ready"
10. Patient is notified
11. Patient can view results in `/patient/lab-results`
**Outcome**: Test results complete and available to patient & doctor

#### Use Case 5.4: Patient Views Lab Results
**Actor**: Patient  
**Flow**:
1. Patient navigates to `/patient/lab-results`
2. Sees all completed lab tests:
   - Test name
   - Date performed
   - Result summary
   - Status (Preliminary/Final)
   - Can download/view detailed reports
3. Can view uploaded images
**Outcome**: Patient has transparent access to diagnostic results

---

### 💰 WORKFLOW 6: FINANCIAL MANAGEMENT & BILLING

#### Use Case 6.1: Admin Creates Invoice for Patient
**Actor**: Admin  
**Preconditions**: 
- Patient is registered
- Service/procedure was performed

**Flow**:
1. Admin navigates to `/admin` → Payments section
2. Clicks "Create Invoice"
3. Form displays:
   - **Patient** (select from dropdown)
   - **Description** (e.g., "Root canal treatment + crown")
   - **Amount** (e.g., "$850.00")
   - **Status** (defaults to "Pending")
   - **Due Date** (when payment is due)
4. Admin submits invoice
5. System creates Invoice record:
   - invoice_number = auto-generated unique ID
   - status = "Pending"
   - created_at = current timestamp
6. Patient receives notification
7. Invoice appears in patient's `/patient/payments`
**Outcome**: Invoice created, patient can pay

#### Use Case 6.2: Patient Views Invoices & Payment History
**Actor**: Patient  
**Flow**:
1. Patient navigates to `/patient/payments`
2. Views all invoices:
   - Description of service
   - Amount due
   - Status (Pending/Paid/Void)
   - Due date
3. Can view payment history
4. Can pay pending invoices (if payment gateway integrated)
**Outcome**: Patient has financial transparency

#### Use Case 6.3: Patient Makes Payment
**Actor**: Patient  
**Preconditions**: 
- Invoice exists with status "Pending"
- Payment gateway is integrated

**Flow**:
1. Patient clicks "Pay Invoice"
2. Directed to payment form
3. Enters payment details (card, etc.)
4. Payment processor processes transaction
5. If successful:
   - System creates PaymentTransaction record
   - Status = "Succeeded"
   - Invoice status → "Paid"
   - paid_at = current timestamp
   - processed_by = payment system
   - provider_reference = payment gateway reference
6. Patient receives payment confirmation
7. Payment appears in payment history
**Outcome**: Invoice paid, financial record updated

#### Use Case 6.4: Admin Voids Invoice
**Actor**: Admin  
**Preconditions**: Invoice exists

**Flow**:
1. Admin reviews invoice
2. If service was not provided or needs to be cancelled
3. Clicks "Void Invoice"
4. System records:
   - Status → "Void"
5. Patient no longer sees in pending payments
**Outcome**: Invoice cancelled in system

---

### 📊 WORKFLOW 7: REPORTING & ANALYTICS

#### Use Case 7.1: Admin Views System Dashboard
**Actor**: Admin  
**Flow**:
1. Admin navigates to `/admin`
2. Dashboard displays:
   - Total patients registered
   - Total appointments (by status)
   - Pending lab requests
   - Outstanding invoices
   - System health metrics
3. Can drill down into each metric
**Outcome**: Admin has system overview

#### Use Case 7.2: Doctor Views Schedule Dashboard
**Actor**: Doctor  
**Flow**:
1. Doctor navigates to `/doctor`
2. Dashboard shows:
   - Today's appointments
   - Upcoming appointments
   - Pending treatment records (drafts)
   - Outstanding prescriptions to issue
3. Quick access to patient records
**Outcome**: Doctor has prioritized task list

#### Use Case 7.3: Patient Views Health Dashboard
**Actor**: Patient  
**Flow**:
1. Patient navigates to `/patient`
2. Dashboard shows:
   - Upcoming appointments
   - Active prescriptions
   - Pending invoices
   - Recent lab results
3. Quick navigation to all features
**Outcome**: Patient has consolidated health overview

---

### 🔐 WORKFLOW 8: AUTHENTICATION & AUTHORIZATION

#### Use Case 8.1: User Login
**Actor**: Any user (Patient/Doctor/Admin/etc)  
**Flow**:
1. User navigates to `/login`
2. Enters username/email and password
3. System validates credentials
4. If valid:
   - JWT access_token generated (short-lived, ~15 minutes)
   - JWT refresh_token generated (long-lived, ~7 days)
   - Tokens sent to frontend
   - Frontend stores tokens in secure storage
5. User redirected to role-based dashboard:
   - Patient → `/patient`
   - Doctor → `/doctor`
   - Admin → `/admin`
   - Lab Technician → `/lab`
6. If invalid:
   - Error message shown
   - User remains on login page
**Outcome**: User authenticated, session established

#### Use Case 8.2: Automatic Token Refresh
**Actor**: System (automatic)  
**Flow**:
1. User makes API request with access_token
2. If access_token is valid:
   - Request proceeds normally
3. If access_token expired:
   - Frontend intercepts 401 error
   - Sends refresh_token to `/auth/token/refresh/`
   - Server validates refresh_token
   - If valid: returns new access_token
   - Retry original request with new token
   - User doesn't notice interruption
4. If refresh_token expired:
   - User session ended
   - Redirect to login
**Outcome**: Seamless token management, secure sessions

#### Use Case 8.3: User Logout
**Actor**: Any user  
**Flow**:
1. User clicks "Logout"
2. Frontend removes tokens from storage
3. Frontend clears user state
4. Redirect to `/login`
**Outcome**: Session terminated

#### Use Case 8.4: Role-Based Access Control (RBAC)
**Actor**: System (automatic)  
**Flow**:

**Example: Accessing Patient's EMR**
1. Patient (User A) tries to access their own EMR
   - Permission check: Is user authenticated? YES
   - Permission check: Is patient viewing own record? YES
   - Access granted ✓

2. Doctor (User B) tries to access Patient A's EMR
   - Permission check: Is user authenticated? YES
   - Permission check: Is doctor a healthcare worker? YES
   - Permission check: Is patient their assigned patient? Varies by system
   - Usually GRANTED for doctors ✓

3. Patient C tries to access Patient A's EMR
   - Permission check: Is user authenticated? YES
   - Permission check: Is patient viewing own record? NO (different patient)
   - Access denied ✗
   - Error message: "You don't have permission to view this record"

**Row-Level Filtering**
- Admin queries: See all appointments, treatments, lab results
- Doctor queries: See only own appointments + their patients' records
- Patient queries: See only own records
- Lab Tech queries: See all lab requests/results

**Outcome**: Data security maintained through authorization

---

## System Functions by Feature

### 🏥 CLINIC MANAGEMENT FUNCTIONS

| Function | Actor | Purpose | Data Involved |
|----------|-------|---------|---------------|
| **Register Patient** | Admin/Doctor/Patient | Add new patient to system | User, Patient profile |
| **Update Demographics** | Admin/Doctor/Patient | Modify patient information | Insurance, contact info |
| **Create Doctor Profile** | Admin | Register dentist | License, specialty, fees |
| **Manage Specialties** | System (fixed) | Define dental specialties | 10 dental specialty types |
| **Book Appointment** | Patient/Admin/Doctor | Schedule clinical visit | Appointment, doctor, time slot |
| **Update Appointment Status** | Doctor/Admin | Track visit progress | Appointment status |
| **View Schedule** | Doctor | See all appointments | Appointments for timeframe |
| **Create EMR** | Admin/Doctor | Initialize medical record | Patient, EMR, allergies |
| **Update EMR** | Doctor | Add medical history | Chronic diseases, medications |
| **Create Treatment Record** | Doctor | Document clinical visit | Chief complaint, diagnosis, procedures |
| **Sign Treatment** | Doctor | Finalize treatment record | signed_at, status change |
| **View Patient History** | Doctor | Access complete patient data | All records for patient |
| **Create Clinical Event** | System (automatic) | Log all changes | Event type, timestamp, actor |

### 💊 PRESCRIPTION FUNCTIONS

| Function | Actor | Purpose | Data Involved |
|----------|-------|---------|---------------|
| **Issue Prescription** | Doctor | Order medications | Medication, dosage, frequency |
| **View Prescriptions** | Patient/Doctor/Pharmacist | See medication orders | All prescription details |
| **Add Prescription Items** | Doctor | Specify individual meds | Name, strength, instructions |
| **Update Prescription** | Doctor | Modify before issued | Any field except if fulfilled |
| **Mark Fulfilled** | Pharmacist | Track dispensing | Item quantity, refills |
| **Manage Refills** | Patient/Pharmacist | Request/track refills | Refill count, status |
| **Cancel Prescription** | Doctor/Admin | Stop medication order | Reason, timestamp |

### 🔬 LABORATORY FUNCTIONS

| Function | Actor | Purpose | Data Involved |
|----------|-------|---------|---------------|
| **Order Lab Tests** | Doctor | Request diagnostic tests | Test type, specimen, priority |
| **Accept Lab Request** | Lab Tech | Confirm test receipt | Request status, timestamp |
| **Start Testing** | Lab Tech | Begin test procedures | Test status update |
| **Record Results** | Lab Tech | Document test findings | Values, abnormal flags |
| **Upload Reports** | Lab Tech | Attach test documents | PDF files, images |
| **Verify Results** | Lab Manager/Tech | Approve final results | Status → Final, released_at |
| **View Results** | Patient/Doctor/Lab Tech | Access test outcomes | Results, attachments |
| **Manage Test Types** | System (fixed) | Define available tests | 8 test type categories |

### 💰 PAYMENT FUNCTIONS

| Function | Actor | Purpose | Data Involved |
|----------|-------|---------|---------------|
| **Create Invoice** | Admin | Bill for services | Amount, description, due date |
| **View Invoices** | Patient/Admin | See bills | Invoice details, status |
| **Pay Invoice** | Patient/Admin | Settle payment | Card info, transaction |
| **Record Payment** | System (auto) | Track transaction | Amount, method, provider ref |
| **Void Invoice** | Admin | Cancel billing | Status change, reason |
| **View Payment History** | Patient/Admin | See past transactions | All payment details |

### 👥 USER MANAGEMENT FUNCTIONS

| Function | Actor | Purpose | Data Involved |
|----------|-------|---------|---------------|
| **Register User** | Admin/Self | Create account | Email, password, role |
| **Update Profile** | User/Admin | Modify user info | Any user field |
| **Assign Role** | Admin | Set user permissions | Role selection |
| **Verify Email** | System/User | Confirm email ownership | Verification token |
| **Reset Password** | User | Recover account access | Password reset token |
| **Deactivate Account** | Admin | Disable user | is_active flag |
| **Login** | Any User | Establish session | Credentials → JWT tokens |
| **Refresh Token** | System (auto) | Maintain session | refresh_token → access_token |
| **Logout** | Any User | End session | Token removal |

---

## Data Flow Diagrams

### Appointment Booking Flow
```
Patient
   ↓
[Login] → Access `/patient/appointments`
   ↓
[Load Doctors] → API: GET /clinic/doctors/
   ↓
Backend: DoctorProfileViewSet.list()
   ├─ Query: DoctorProfile.objects.all()
   └─ Response: [{id, doctor_name, specialty_display, ...}]
   ↓
Frontend: Renders Specialty Dropdown
   ├─ Extracts unique specialties from doctors
   ├─ Groups: General Dentistry, Orthodontics, etc.
   └─ Display: Human-readable names
   ↓
Patient: Selects Specialty (e.g., "Orthodontics")
   ↓
Frontend: Filters Doctors by Specialty
   └─ Shows: [Dr. James Smith]
   ↓
Patient: Fills Form
   ├─ Doctor: Dr. James Smith
   ├─ Date/Time: 2026-05-25 14:30
   └─ Reason: "Teeth alignment"
   ↓
Patient: Clicks "Book Appointment"
   ↓
Frontend: Validates Form
   ├─ All required fields? ✓
   ├─ Valid datetime? ✓
   └─ Doctor selected? ✓
   ↓
Frontend: API POST /clinic/appointments/
   ├─ Payload: {
   │     patient: {id},
   │     doctor: {id},
   │     scheduled_start: "2026-05-25T14:30:00Z",
   │     scheduled_end: "2026-05-25T15:00:00Z",
   │     reason: "Teeth alignment"
   │   }
   └─ Header: Authorization: Bearer {access_token}
   ↓
Backend: AppointmentViewSet.create()
   ├─ Authenticate user ✓
   ├─ Check permission: IsPatient or IsDoctor or IsAdmin ✓
   ├─ Call ClinicService.book_appointment()
   │  ├─ Validate: Doctor exists ✓
   │  ├─ Validate: No time conflict ✓
   │  ├─ Create Appointment record
   │  │  ├─ patient_id = {patient id}
   │  │  ├─ doctor_id = {doctor id}
   │  │  ├─ status = "Scheduled"
   │  │  ├─ booked_by = {current user}
   │  │  └─ created_at = now()
   │  ├─ Save to database
   │  └─ Return created appointment
   ├─ Serialize with AppointmentSerializer
   └─ Response: {id, patient, doctor, status, created_at...}
   ↓
Frontend: Success Response (200 OK)
   ├─ Reset form
   ├─ Clear specialty selection
   ├─ Invalidate appointments cache
   ├─ Refetch appointments list
   ├─ Show success message
   └─ Update "My appointments" table
   ↓
Patient: Sees new appointment in list
   └─ Status: "Scheduled"
```

### Treatment Record Creation & EMR Update Flow
```
Doctor
   ↓
[Complete Patient Visit]
   ↓
Doctor: Navigates to `/doctor/treatments`
   ├─ Click "Create Treatment Record"
   ├─ Form auto-fills:
   │  ├─ Patient (from appointment)
   │  ├─ Doctor (current user)
   │  └─ Visit datetime
   └─ Display: Empty form for doctor notes
   ↓
Doctor: Fills Treatment Form
   ├─ Chief Complaint: "Lower left molar pain"
   ├─ Symptoms: "Sharp pain when chewing"
   ├─ Diagnosis: "Cavitated caries"
   ├─ Procedures: "Class II amalgam restoration"
   ├─ Vitals: {pulse: 78, BP: "120/80"}
   ├─ Doctor Notes: "Deep cavity, removed decay..."
   ├─ Treatment Plan: "Monitor for sensitivity"
   ├─ Follow-up: Yes
   └─ Follow-up Date: 2026-06-08
   ↓
Doctor: Clicks "Save as Draft"
   ↓
Frontend: POST /clinic/treatments/
   └─ Payload: {patient, doctor, chief_complaint, ...}
   ↓
Backend: TreatmentRecordViewSet.create()
   ├─ Validate & create TreatmentRecord
   ├─ status = "Draft"
   └─ Response: created record
   ↓
Frontend: Displays "Draft saved"
   ↓
Doctor: Reviews Record (can edit)
   └─ Makes additional notes
   ↓
Doctor: Clicks "Sign Treatment Record"
   ↓
Frontend: POST /clinic/treatments/{id}/sign/
   ↓
Backend: ClinicService.sign_treatment()
   ├─ Verify: status = "Draft" ✓
   ├─ Update: status = "Signed"
   ├─ Update: signed_at = now()
   ├─ Save to database
   │
   ├─ CREATE EMRClinicalEvent
   │  ├─ emr_id = patient.emr.id
   │  ├─ event_type = "treatment_record_signed"
   │  ├─ title = "Treatment record: Cavitated caries"
   │  ├─ recorded_by = doctor
   │  ├─ occurred_at = now()
   │  └─ Save to database
   │
   └─ Return: Updated treatment record
   ↓
Frontend: Treatment locked (read-only)
   ├─ Display: "Signed on {date}"
   ├─ Cannot edit
   └─ Show: Doctor signature
   ↓
Patient: Views Updated EMR (if viewing)
   ├─ Treatment appears in history
   ├─ Can view doctor's summary
   └─ Cannot modify
   ↓
System: EMR Audit Trail Updated
   └─ Clinical event recorded for compliance
```

### Lab Test Ordering & Results Flow
```
Doctor (Ordering)
   ↓
Doctor: Reviews Patient Exam
   └─ Needs: Blood test, X-ray
   ↓
Doctor: Navigate to `/doctor/lab-requests`
   ├─ Click "New Lab Request"
   └─ Select Patient from dropdown
   ↓
Doctor: Adds Tests
   ├─ Test 1: CBC (Complete Blood Count)
   │  ├─ Type: Blood Test
   │  ├─ Specimen: Venous blood
   │  ├─ Instructions: "Fasting required"
   │  └─ Add Test
   ├─ Test 2: Panoramic X-ray
   │  ├─ Type: X-Ray
   │  ├─ Body Site: Teeth
   │  └─ Add Test
   └─ Priority: Routine
   ↓
Doctor: Submits Request
   ↓
Backend: LabRequestViewSet.create()
   ├─ Create LabRequest record
   │  ├─ patient_id = {id}
   │  ├─ requested_by = doctor
   │  ├─ status = "Requested"
   │  ├─ requested_at = now()
   │  └─ priority = "Routine"
   │
   ├─ Create LabRequestTest for CBC
   │  ├─ request_id = {lab request id}
   │  ├─ test_type = "Blood Test"
   │  ├─ name = "Complete Blood Count"
   │  ├─ status = "Pending"
   │  └─ Save
   │
   └─ Create LabRequestTest for X-ray
      ├─ request_id = {lab request id}
      ├─ test_type = "X-Ray"
      ├─ name = "Panoramic X-ray"
      ├─ status = "Pending"
      └─ Save
   ↓
Lab System: Notified of new request
   ↓
---
Lab Technician (Processing)
   ↓
Lab Tech: Navigates to `/lab/requests`
   ├─ Views: All "Requested" orders
   ├─ Selects: CBC + X-ray for Patient
   └─ Clicks: "Accept Request"
   ↓
Backend: LabRequestViewSet.accept()
   ├─ Update: LabRequest.status = "Accepted"
   ├─ Update: accepted_at = now()
   └─ Notify: Lab tech assigned
   ↓
Lab Tech: Performs Tests
   ├─ Collects blood sample
   ├─ Runs CBC analysis
   ├─ Takes dental X-rays
   └─ Clicks: "Mark tests complete"
   ↓
Backend: Update test statuses
   ├─ LabRequest.status = "In Progress"
   ├─ LabRequestTest[CBC].status = "In Progress"
   └─ LabRequestTest[X-ray].status = "In Progress"
   ↓
Lab Tech: Enters Results
   ├─ Navigate to results entry
   ├─ Create Result for CBC:
   │  ├─ Result Title: "Complete Blood Count"
   │  ├─ Detailed Report: Full values
   │  ├─ Abnormal Flag: FALSE (all normal)
   │  ├─ Upload Report PDF
   │  └─ Status: "Preliminary"
   │
   └─ Create Result for X-ray:
      ├─ Result Title: "Panoramic X-ray"
      ├─ Summary: "Mild periodontal changes"
      ├─ Upload X-ray Images (DICOM/JPEG)
      ├─ Status: "Preliminary"
      └─ Save
   ↓
Backend: Create LabResult records
   ├─ Each result stored with attachments
   ├─ test_id linked for traceability
   ├─ performed_by = lab tech
   ├─ status = "Preliminary"
   └─ results stored in database
   ↓
Lab Manager: Reviews Results
   ├─ Navigate to results queue
   ├─ Review each result
   ├─ Verify values are realistic
   ├─ Verify images are clear
   ├─ Clicks: "Verify & Release"
   ↓
Backend: Finalize Results
   ├─ Update: LabResult.status = "Final"
   ├─ Update: verified_by = manager
   ├─ Update: released_at = now()
   ├─ Update: LabRequest.status = "Result Ready"
   ├─ Update: LabRequestTest.status = "Completed"
   ├─ Create EMRClinicalEvent: "Lab results available"
   └─ Notify: Patient & Doctor
   ↓
---
Patient & Doctor (Viewing Results)
   ↓
Patient: Email notification
   ├─ "Your lab results are ready"
   ├─ Click link or navigate to `/patient/lab-results`
   └─ View:
      ├─ CBC Results:
      │  ├─ Summary: All normal
      │  ├─ Download detailed report PDF
      │  └─ View individual values
      └─ X-ray Images:
         ├─ View panoramic image
         ├─ Zoom/pan
         └─ Download DICOM file
   ↓
Doctor: Notified
   ├─ Can access results
   ├─ Consider results in treatment planning
   ├─ Add notes to treatment record
   └─ May order follow-up tests if needed
   ↓
System: Audit Trail Complete
   └─ All steps logged in EMR clinical events
```

---

## Authentication & Authorization

### Authentication Flow (JWT)

```
1. LOGIN
   ┌─────────────┐
   │   Patient   │
   └──────┬──────┘
          │ POST /auth/token/
          │ {username: "john@example.com", password: "***"}
          ↓
   ┌─────────────────┐
   │ Django Backend  │
   └──────┬──────────┘
          │ 1. Validate credentials
          │ 2. Generate JWT tokens
          │ 3. Return tokens
          ↓
   ┌─────────────┐
   │  Frontend   │ ← access_token (expires in ~15 min)
   │   Storage   │ ← refresh_token (expires in ~7 days)
   └──────┬──────┘
          │ Store in secure storage (localStorage/sessionStorage)
          ↓

2. AUTHENTICATED REQUEST
   ┌─────────────────────────────────┐
   │ GET /clinic/appointments/       │
   │ Header: Authorization: Bearer   │
   │         {access_token}          │
   └──────┬────────────────────────┬─┘
          │                        │
   ┌──────▼─────┐           ┌──────▼──────┐
   │ Token Valid?│           │ Token Valid?│
   └──────┬─────┘           └──────┬──────┘
          │ YES                    │ NO (expired)
          │                        │
   ┌──────▼──────────┐      ┌──────▼──────────────┐
   │ Process Request │      │ POST /auth/token/   │
   │ Return Results  │      │ refresh/            │
   └────────────────┘      │ {refresh_token}     │
                           └──────┬──────────────┘
                                  │
                           ┌──────▼──────────┐
                           │ Issue new       │
                           │ access_token    │
                           │ Retry request   │
                           └─────────────────┘

3. LOGOUT
   ┌────────────┐
   │   User     │
   │ Click      │
   │ Logout     │
   └─────┬──────┘
         │ DELETE tokens from storage
         │ Clear user state
         │ Redirect to /login
         ↓
   ┌────────────┐
   │   Login    │
   │   Page     │
   └────────────┘
```

### Authorization Levels

```
DATA ACCESS MATRIX:

                 Patient Records    Doctor Records    Lab Records    Admin Data
Patient      │    Self Only       │      NONE        │     NONE      │    NONE
Doctor       │    Assigned Only   │      SELF        │    Role-based │    NONE
Lab Tech     │    When Ordered    │    Via Rx/Ord    │     ALL       │    NONE
Pharmacist   │    When Rx'd       │    Via Rx        │     NONE      │    NONE
Admin        │      ALL           │      ALL         │     ALL       │    ALL

ROW-LEVEL FILTERING:
- Admin: SELECT * FROM Appointments
- Doctor: SELECT * FROM Appointments WHERE doctor = current_user OR patient IN (assigned_patients)
- Patient: SELECT * FROM Appointments WHERE patient = current_user
- Lab: SELECT * FROM LabRequest WHERE status IN ["Requested", "Accepted", "In Progress"]

PERMISSION CHECKS:
1. Is user authenticated? → Check JWT token
2. Does user have required role? → Check user.role
3. Does user own the resource? → Check user_id == resource.user_id (or similar)
4. Is the resource accessible to user's role? → Check role-based rules
```

---

## Summary Table: Functions, Actors, and Data

| Process | Actor | Function | Input | Output | Data Changed |
|---------|-------|----------|-------|--------|--------------|
| **Registration** | Patient/Admin | Register patient | Demographics, insurance | Patient ID, User created | User, Patient |
| **Appointment** | Patient | Book appointment | Specialty, doctor, datetime | Appointment ID | Appointment |
| **Treatment** | Doctor | Document visit | Chief complaint, procedures | Treatment ID, signed | Treatment, EMR |
| **Prescription** | Doctor | Issue medication | Medication details | Prescription ID, items | Prescription |
| **Lab Order** | Doctor | Order tests | Test types, priority | Lab Request ID | LabRequest |
| **Lab Result** | Lab Tech | Enter results | Test values, images | Lab Result ID | LabResult |
| **Invoice** | Admin | Bill patient | Amount, description | Invoice ID | Invoice |
| **Payment** | Patient | Pay bill | Card details, amount | Transaction ID | Invoice, Payment |
| **EMR Update** | Doctor | Update medical history | Allergies, medications | EMR updated | EMR, Clinical Event |

---

## System Strengths

✅ **Comprehensive**: All clinic operations covered  
✅ **Secure**: JWT authentication, role-based access  
✅ **Auditable**: Clinical events logged for compliance  
✅ **User-Friendly**: Role-specific dashboards  
✅ **Scalable**: RESTful API, microservice-style apps  
✅ **Flexible**: JSON fields for extensible data  

---

*Generated for Dental Clinic Management System v1.0*
