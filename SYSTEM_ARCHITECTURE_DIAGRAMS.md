# 🏥 DENTAL CLINIC SYSTEM - ARCHITECTURE & VISUAL DIAGRAMS

## System Architecture Overview

```
┌────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React/Vite)                       │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  Patient Dashboard    Doctor Dashboard    Admin Panel    Lab      │
│  ├─ Appointments      ├─ Schedule        ├─ Users       ├─ Tests │
│  ├─ EMR              ├─ Treatments      ├─ Docs        ├─ Results
│  ├─ Prescriptions    ├─ Prescriptions   ├─ System      └─ Report │
│  ├─ Lab Results      ├─ Lab Orders      └─ Reports                │
│  └─ Payments         └─ Patients                                   │
│                                                                    │
└────────────────────────┬─────────────────────────────────────────┘
                         │ HTTP/HTTPS + JWT
                         ↓
        ┌────────────────────────────────────┐
        │    API Gateway / Authentication    │
        │      (JWT Token Validation)        │
        └────────────────┬───────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────────┐
│                    BACKEND (Django REST)                           │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │  Auth    │  │ Patients │  │  Clinic  │  │   Lab    │          │
│  │   App    │  │   App    │  │   App    │  │   App    │          │
│  ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤          │
│  │ User     │  │ Patient  │  │Doctor    │  │Lab Req   │          │
│  │ Views    │  │ Views    │  │Views     │  │Views     │          │
│  │ Auth     │  │ Manage   │  │Create:   │  │ ├─Results│          │
│  │          │  │ Patient  │  │ • Appt   │  │ └─Uploads│          │
│  └──────────┘  └──────────┘  │ • Treat  │  └──────────┘          │
│                              │ • EMR    │                          │
│                              │ • Rx     │  ┌──────────┐            │
│                              └──────────┘  │ Payments │            │
│                                            │   App    │            │
│                                            ├──────────┤            │
│                                            │ Invoices │            │
│                                            │ Transact │            │
│                                            └──────────┘            │
│                                                                    │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Business Logic Layer (Services)                           │  │
│  │  ├─ ClinicService        (appointments, treatments, EMR)   │  │
│  │  ├─ LabService           (test requests, results)          │  │
│  │  ├─ PatientService       (patient registration)            │  │
│  │  ├─ AuthService          (user authentication)             │  │
│  │  └─ PaymentService       (invoicing, transactions)         │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Data Access Layer (Models)                                │  │
│  │  ├─ User (roles, credentials)                              │  │
│  │  ├─ Patient (demographics, insurance)                      │  │
│  │  ├─ DoctorProfile (specialty, fees)                        │  │
│  │  ├─ Appointment (schedule, status)                         │  │
│  │  ├─ EMR (medical history)                                  │  │
│  │  ├─ TreatmentRecord (visit documentation)                  │  │
│  │  ├─ Prescription (medications)                             │  │
│  │  ├─ LabRequest & LabResult (diagnostics)                   │  │
│  │  └─ Invoice & PaymentTransaction (billing)                 │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                    │
└────────────────────────┬────────────────────────────────────────┘
                         │ ORM (Django ORM)
                         ↓
        ┌────────────────────────────────┐
        │  Database (SQLite / PostgreSQL)│
        │  ├─ auth_user                  │
        │  ├─ patients_patient           │
        │  ├─ clinic_doctorprofile       │
        │  ├─ clinic_appointment         │
        │  ├─ clinic_emr                 │
        │  ├─ clinic_treatmentrecord     │
        │  ├─ clinic_prescription        │
        │  ├─ lab_labrequest             │
        │  ├─ lab_labresult              │
        │  └─ payments_invoice           │
        └────────────────────────────────┘
```

---

## Patient Journey - End-to-End

```
┌─────────────────────────────────────────────────────────────────────┐
│                     PATIENT JOURNEY MAP                             │
└─────────────────────────────────────────────────────────────────────┘

STAGE 1: ONBOARDING
┌──────────────┐
│ Self-Register│
└──────┬───────┘
       │ Email + Password + Demographics
       │
       ├─→ Verify Email
       │   
       └─→ Account Active ✓
           └─→ Can Login


STAGE 2: APPOINTMENT BOOKING
┌──────────────────────────────────────────┐
│ Patient Login → Dashboard → "Book Appt"  │
└──────┬───────────────────────────────────┘
       │
       ├─→ Select Specialty (Orthodontics)
       │   ├─ Loads all dentists
       │   ├─ Extracts unique specialties
       │   └─ Filters by selection
       │
       ├─→ Select Doctor (Dr. James Smith)
       │   ├─ Shows name & specialty
       │   └─ Shows consultation fee
       │
       ├─→ Pick Date/Time (2026-05-25 14:30)
       │   ├─ datetime-local picker
       │   └─ Validates no conflicts
       │
       ├─→ Enter Reason ("Teeth alignment")
       │
       └─→ Book! ✓
           └─→ Appointment Created (Scheduled)


STAGE 3: VISIT PREPARATION
┌─────────────────────────────────┐
│ View Appointment in Calendar    │
├─────────────────────────────────┤
│ • Doctor: Dr. James Smith       │
│ • Time: May 25, 2:30 PM         │
│ • Reason: Teeth alignment       │
│ • Status: Scheduled             │
└─────────────────────────────────┘


STAGE 4: CLINICAL VISIT
┌────────────────────────────────────────────┐
│ Patient Arrives at Clinic                  │
├────────────────────────────────────────────┤
│ Status: Scheduled → Checked In              │
│                                             │
│ Doctor Examines Patient                    │
│ ├─ Assesses teeth alignment                │
│ ├─ Takes X-rays (Lab Request)              │
│ └─ Discusses treatment options             │
└────────────────────────────────────────────┘


STAGE 5: TREATMENT DOCUMENTATION
┌────────────────────────────────────────────┐
│ Doctor Creates Treatment Record            │
├────────────────────────────────────────────┤
│ • Chief Complaint: Crowded teeth           │
│ • Findings: Severe crowding, tooth #12     │
│ • Diagnosis: Severe dental crowding        │
│ • Plan: Referral for orthodontic eval      │
│ • Doctor Signs Record                      │
└────────────────────────────────────────────┘
       │
       └─→ EMR Updated with visit
           └─→ Clinical event logged


STAGE 6: DIAGNOSTIC TESTING
┌────────────────────────────────────────────┐
│ Doctor Ordered: Panoramic X-ray            │
├────────────────────────────────────────────┤
│ Lab Request Status: In Progress             │
│                                             │
│ Lab Tech:                                  │
│ • Takes panoramic X-ray                    │
│ • Uploads digital image                    │
│ • Verifies image quality                   │
│ • Releases result (Final)                  │
└────────────────────────────────────────────┘
       │
       └─→ Patient Notified: Results Ready


STAGE 7: RESULTS & FOLLOW-UP
┌────────────────────────────────────────────┐
│ Patient Views Lab Results                  │
├────────────────────────────────────────────┤
│ • Panoramic X-ray image visible            │
│ • Doctor notes: "Severe crowding noted"    │
│ • Recommendation: See orthodontist         │
│ • Can download full report                 │
└────────────────────────────────────────────┘


STAGE 8: BILLING
┌────────────────────────────────────────────┐
│ Admin Creates Invoice                      │
├────────────────────────────────────────────┤
│ Description: Consultation + X-rays         │
│ Amount: $150.00                            │
│ Due: 2026-06-08                            │
│ Status: Pending                            │
└────────────────────────────────────────────┘
       │
       └─→ Patient Notified: Invoice Ready


STAGE 9: PAYMENT
┌────────────────────────────────────────────┐
│ Patient Pays Invoice                       │
├────────────────────────────────────────────┤
│ • Clicks Pay                               │
│ • Enters card details                      │
│ • Payment processed                        │
│ • Invoice marked Paid                      │
│ • Payment receipt sent                     │
└────────────────────────────────────────────┘


STAGE 10: ONGOING ACCESS
┌────────────────────────────────────────────┐
│ Patient Dashboard Shows:                   │
├────────────────────────────────────────────┤
│ ✓ Treatment history                        │
│ ✓ EMR (medical conditions, allergies)      │
│ ✓ Lab results archive                      │
│ ✓ Payment history                          │
│ ✓ Can book new appointments                │
│ ✓ Can request follow-ups                   │
└────────────────────────────────────────────┘
```

---

## Doctor Workflow - Daily Operations

```
┌──────────────────────────────────────────────────────────────────┐
│                 DOCTOR DAILY WORKFLOW                            │
└──────────────────────────────────────────────────────────────────┘

MORNING
└─→ Login → Doctor Dashboard
   └─→ Today's View:
       ├─ 3 Appointments at 9:00, 10:30, 14:00
       ├─ 2 Pending Treatment Records (drafts)
       └─ 1 Pending Lab Result Review


APPOINTMENT #1: 9:00 AM
└─→ Patient: John Doe
   ├─ Reason: "Routine checkup"
   ├─ Status: Scheduled → Checked In
   │
   ├─ EXAMINATION
   │  ├─ Visual inspection
   │  ├─ Probing
   │  └─ Assessment: "No cavities, good oral hygiene"
   │
   └─ AFTER VISIT
      └─ Create Treatment Record
         ├─ Chief Complaint: Routine checkup
         ├─ Findings: No pathology
         ├─ Diagnosis: No disease
         ├─ Plan: Continue regular oral hygiene
         ├─ No procedures needed
         ├─ No lab orders needed
         ├─ No prescriptions needed
         ├─ Doctor SIGNS record
         └─ Status: Signed (locked)


APPOINTMENT #2: 10:30 AM
└─→ Patient: Sarah Smith
   ├─ Reason: "Tooth pain"
   ├─ Status: Scheduled → Checked In
   │
   ├─ EXAMINATION
   │  ├─ Chief Complaint: "Lower right molar pain"
   │  ├─ Probing: Positive percussion
   │  ├─ Assessment: "Likely pulpal involvement"
   │
   └─ AFTER VISIT
      ├─ Order Lab Tests
      │  └─ Request: CBCT (cone beam CT) scan
      │
      ├─ Create Treatment Record
      │  ├─ Chief Complaint: Spontaneous molar pain
      │  ├─ Diagnosis: "Suspected irreversible pulpitis #46"
      │  ├─ Plan: "Endodontic therapy (root canal)"
      │  ├─ Vitals: Normal
      │  └─ Doctor SIGNS
      │
      └─ Issue Prescription
         ├─ Medication 1: Ibuprofen 600mg
         │  └─ 3x daily for 5 days
         ├─ Medication 2: Amoxicillin 500mg
         │  └─ 3x daily for 7 days
         ├─ Instructions: "Take with food"
         └─ Prescription ISSUED


AFTERNOON ADMIN
└─→ Review Pending Tasks
   ├─ PENDING TREATMENT RECORDS (DRAFTS)
   │  ├─ Draft from yesterday
   │  │  ├─ Review content
   │  │  ├─ Add final notes if needed
   │  │  └─ SIGN to finalize
   │  │
   │  └─ Auto-saved draft from morning
   │     ├─ Complete missing information
   │     └─ SIGN
   │
   ├─ PENDING LAB RESULTS
   │  ├─ X-ray from yesterday's patient
   │  │  ├─ Review image
   │  │  ├─ Review tech's notes
   │  │  ├─ Add doctor's interpretation
   │  │  └─ Approve/verify
   │  │
   │  └─ Blood test results
   │     ├─ Review abnormal values
   │     └─ Consider impact on treatment
   │
   └─ PATIENT MESSAGES
      ├─ Follow-up questions about treatment
      └─ Refill requests (forward to pharmacist)


APPOINTMENT #3: 2:00 PM
└─→ Patient: Mike Johnson
   ├─ Previous Appointment: Consultation
   ├─ Today: Follow-up from prescribed antibiotics
   ├─ Status: Scheduled → Checked In
   │
   ├─ FOLLOW-UP EXAMINATION
   │  ├─ How did antibiotics work?
   │  ├─ Swelling reduced? Pain decreased?
   │  ├─ Ready for root canal appointment?
   │
   └─ AFTER VISIT
      ├─ Update Treatment Plan
      │  ├─ Removed prescription (antibiotics completed)
      │  ├─ Scheduled root canal for next week
      │  └─ Doctor SIGNS update
      │
      └─ Create Follow-up Appointment
         ├─ Endodontic therapy scheduled
         ├─ 1 hour appointment block
         └─ Booked with endodontist


END OF DAY
└─→ Check Dashboard Summary
   ├─ All Treatment Records signed: ✓
   ├─ All Lab Results reviewed: ✓
   ├─ All Prescriptions issued: ✓
   ├─ Patient notifications sent: ✓
   └─ Ready for tomorrow
```

---

## Lab Workflow - Test Processing

```
┌──────────────────────────────────────────────────────────────────┐
│              LAB TECHNICIAN WORKFLOW                             │
└──────────────────────────────────────────────────────────────────┘

MORNING TASK: REVIEW INCOMING REQUESTS
└─→ Navigate to Lab Dashboard
   └─→ Requests with status "Requested"
       ├─ Request #1: CBC (Complete Blood Count)
       │  ├─ Doctor: Dr. Sarah Patel
       │  ├─ Patient: John Brown
       │  ├─ Priority: Routine
       │  ├─ Clinical Notes: "Pre-op clearance"
       │  └─ Action: ACCEPT REQUEST
       │
       └─ Request #2: CBCT Scan
           ├─ Doctor: Dr. James Smith
           ├─ Patient: Sarah Smith
           ├─ Priority: Urgent
           ├─ Clinical Notes: "Suspected pulpitis"
           └─ Action: ACCEPT REQUEST


PROCESSING: CBC TEST
└─→ Blood Collection
   ├─ Verify patient identity
   ├─ Collect venous blood sample
   ├─ Label with patient ID, date, time
   └─ Place in analyzer
       │
       ├─ Analyzer runs test automatically
       │  ├─ White blood cell count
       │  ├─ Red blood cell count
       │  ├─ Hemoglobin
       │  ├─ Platelet count
       │  └─ All results normal
       │
       └─ Update Request Status: In Progress
           └─ LabRequestTest[CBC]: In Progress


PROCESSING: CBCT SCAN TEST
└─→ Imaging
   ├─ Position patient in scanner
   ├─ Take cone beam CT scan
   ├─ Multiple slices captured
   └─ Digital files saved
       │
       └─ Review images for quality
           ├─ All images clear? ✓
           ├─ No artifacts? ✓
           └─ Ready for analysis


RESULT ENTRY: CBC
└─→ Lab Tech creates Result record
   ├─ Result Title: "Complete Blood Count"
   ├─ Summary: "All values within normal limits"
   ├─ Detailed Report:
   │  ├─ WBC: 7.2 K/µL (normal)
   │  ├─ RBC: 4.8 M/µL (normal)
   │  ├─ Hemoglobin: 14.5 g/dL (normal)
   │  └─ Platelets: 245 K/µL (normal)
   ├─ Abnormal Flag: FALSE
   ├─ Upload Report PDF: CBC_report.pdf
   ├─ Status: Preliminary
   └─ SAVE


RESULT ENTRY: CBCT SCAN
└─→ Lab Tech creates Result record
   ├─ Result Title: "CBCT Scan - Tooth #46"
   ├─ Summary: "Severe crowding. Alveolar bone loss on distal of tooth #46"
   ├─ Detailed Report:
   │  ├─ FINDINGS:
   │  │  ├─ Dental crowding observed
   │  │  ├─ Tooth #46 surrounded
   │  │  ├─ Significant alveolar crest bone loss (>50%)
   │  │  └─ Suspect endodontic involvement
   │  │
   │  └─ IMPRESSION:
   │     └─ "Moderate to severe periodontitis. Endodontic therapy likely needed"
   ├─ Abnormal Flag: TRUE
   ├─ Upload DICOM files: CBCT_tooth46_slice*.dcm (100 slices)
   ├─ Upload JPEG preview: CBCT_tooth46_preview.jpg
   ├─ Status: Preliminary
   └─ SAVE


MIDDAY: VERIFICATION & RELEASE
└─→ Lab Manager reviews all Preliminary results
   │
   ├─ CBC Review
   │  ├─ Check values are accurate
   │  ├─ Verify normal range calculations
   │  ├─ Review PDF report formatting
   │  ├─ Approve: All normal ✓
   │  └─ Action: VERIFY & RELEASE
   │
   ├─ CBCT Review
   │  ├─ Review DICOM slices (scroll through 100+)
   │  ├─ Verify bone measurements accurate
   │  ├─ Review report interpretation
   │  ├─ Approve: Findings accurate ✓
   │  └─ Action: VERIFY & RELEASE
   │
   └─ Both Results Updated:
       ├─ Status: Final (locked)
       ├─ released_at: 2026-05-18 12:30:00
       ├─ verified_by: Lab Manager
       └─ Patient notified automatically


AFTERNOON: FOLLOW-UP
└─→ Check for new requests
   ├─ 2 new requests arrived
   ├─ Accept and begin processing
   └─ Update status in system


PATIENT NOTIFICATION WORKFLOW
└─→ System sends emails to:
   ├─ Patient: "Your lab results are ready"
   ├─ Doctor: "Lab results available for Patient"
   └─ Email contains:
       ├─ Link to access results
       ├─ Summary of findings
       └─ Any abnormal values highlighted


END OF DAY
└─→ Submit daily report
   ├─ Tests processed: 15
   ├─ Results verified: 14
   ├─ Pending verification: 1
   └─ All samples properly stored/discarded
```

---

## Admin Panel - System Management

```
┌──────────────────────────────────────────────────────────────────┐
│             ADMIN SYSTEM MANAGEMENT                              │
└──────────────────────────────────────────────────────────────────┘

DASHBOARD: SYSTEM OVERVIEW
└─→ Key Metrics:
    ├─ Total Patients: 1,247
    ├─ Active Users: 98
    │  ├─ Doctors: 12
    │  ├─ Lab Technicians: 8
    │  ├─ Pharmacists: 3
    │  └─ Patients: 75
    ├─ Appointments (Today): 23
    │  ├─ Scheduled: 20
    │  ├─ Checked In: 2
    │  └─ Completed: 1
    ├─ Pending Lab Results: 7
    ├─ Unpaid Invoices: 34
    │  └─ Total Amount: $12,450.00
    └─ System Health: All systems operational ✓


USER MANAGEMENT
└─→ `/admin/users`
    ├─ CREATE NEW USER
    │  ├─ Email: dr.new@clinic.com
    │  ├─ Username: dr_new_dentist
    │  ├─ Password: Auto-generated
    │  ├─ First Name: New
    │  ├─ Last Name: Dentist
    │  ├─ Role: Doctor
    │  ├─ Phone: (555) 123-4567
    │  └─ CREATE ACCOUNT
    │     └─ Send credentials to email
    │
    ├─ EDIT EXISTING USER
    │  ├─ Search: dr_smith
    │  ├─ View current info
    │  ├─ Update role (if needed)
    │  ├─ Reset password (if requested)
    │  └─ SAVE CHANGES
    │
    ├─ DEACTIVATE USER
    │  ├─ Mark account inactive
    │  ├─ User can no longer login
    │  ├─ Records remain in system (historical)
    │  └─ Can reactivate later
    │
    └─ LIST ALL USERS
       ├─ Search by username, email, role
       ├─ Filter by status (active/inactive)
       ├─ Sort by creation date
       └─ Bulk actions available


DOCTOR PROFILE MANAGEMENT
└─→ `/admin/doctors`
    ├─ VIEW ALL DOCTORS
    │  ├─ List with specialties
    │  ├─ Filter by specialty (Orthodontics, Endodontics, etc.)
    │  └─ Sort by name
    │
    ├─ CREATE DOCTOR PROFILE
    │  ├─ User: Select from existing doctors (or create new)
    │  ├─ License Number: DEN2024007 (unique)
    │  ├─ Specialty: Prosthodontics (dropdown)
    │  ├─ Department: Dental Clinic
    │  ├─ Room Number: 305
    │  ├─ Consultation Fee: $200.00
    │  ├─ Accepting New Patients: Yes (checkbox)
    │  └─ CREATE PROFILE
    │     └─ Doctor appears in appointment booking
    │
    ├─ UPDATE DOCTOR PROFILE
    │  ├─ Modify any field
    │  ├─ Change consultation fee
    │  ├─ Toggle "Accepting Patients" status
    │  └─ SAVE CHANGES
    │
    └─ INACTIVATE DOCTOR
       ├─ Doctor no longer appears in bookings
       ├─ Historical appointments remain
       └─ Can reactivate if needed


PATIENT REGISTRATION (BULK)
└─→ `/admin/patients`
    ├─ REGISTER SINGLE PATIENT
    │  ├─ First Name: John
    │  ├─ Last Name: Doe
    │  ├─ Date of Birth: 1990-05-15
    │  ├─ Sex: Male
    │  ├─ Blood Type: O+
    │  ├─ Phone: (555) 987-6543
    │  ├─ Email: john@example.com
    │  ├─ Address: 123 Main St, City, State
    │  ├─ Emergency Contact: Jane Doe / (555) 111-2222
    │  ├─ Insurance Provider: Blue Cross
    │  ├─ Insurance Policy: BC123456789
    │  └─ CREATE PATIENT
    │
    ├─ IMPORT BULK PATIENTS
    │  ├─ Upload CSV file
    │  ├─ Map columns to patient fields
    │  ├─ Validate data
    │  ├─ Preview import
    │  └─ IMPORT (creates 50+ patients)
    │
    └─ MANAGE PATIENTS
       ├─ Search by name, phone, email
       ├─ View appointment history
       ├─ View treatment records
       ├─ View invoices/payments
       └─ Update demographics


INVOICE & BILLING MANAGEMENT
└─→ `/admin/payments`
    ├─ CREATE INVOICE
    │  ├─ Patient: Select from dropdown
    │  ├─ Description: "Endodontic therapy + post & core"
    │  ├─ Amount: $1,200.00
    │  ├─ Due Date: 2026-06-18
    │  ├─ Status: Pending (default)
    │  └─ CREATE INVOICE
    │     └─ Auto-generates invoice number
    │
    ├─ VIEW ALL INVOICES
    │  ├─ Filter by status: Pending, Paid, Void
    │  ├─ Filter by date range
    │  ├─ Sort by amount, date
    │  └─ Export to CSV/PDF for reporting
    │
    ├─ MANAGE PAYMENT
    │  ├─ Mark invoice as paid manually
    │  ├─ Record payment date
    │  ├─ Record payment method
    │  ├─ Record payment reference
    │  └─ SAVE
    │
    └─ VOID INVOICE
       ├─ Select invoice to void
       ├─ Enter reason for voiding
       └─ VOID (removes from patient's balance)


SYSTEM CONFIGURATION
└─→ `/admin/system`
    ├─ GENERAL SETTINGS
    │  ├─ Clinic Name: "Smile Dental Clinic"
    │  ├─ Clinic Address: "456 Oak Ave, City, State"
    │  ├─ Phone: (555) 555-1234
    │  ├─ Email: info@smiledentalclinic.com
    │  ├─ Website: www.smiledentalclinic.com
    │  └─ SAVE
    │
    ├─ APPOINTMENT SETTINGS
    │  ├─ Default appointment duration: 30 minutes
    │  ├─ Appointment buffer time: 10 minutes
    │  ├─ Appointment cancellation period: 24 hours
    │  ├─ Allow overbooking: No
    │  └─ SAVE
    │
    ├─ EMR SETTINGS
    │  ├─ EMR required for treatment: Yes
    │  ├─ Treatment sign-off required: Yes
    │  ├─ Retention period: 7 years
    │  └─ SAVE
    │
    ├─ NOTIFICATION SETTINGS
    │  ├─ Send appointment reminders: Yes (24h before)
    │  ├─ Send lab result alerts: Yes
    │  ├─ Send prescription updates: Yes
    │  ├─ Send payment reminders: Yes (7d before due)
    │  └─ SAVE
    │
    └─ DATABASE BACKUP
       ├─ Last backup: 2026-05-18 02:00 AM
       ├─ Backup frequency: Daily at 2:00 AM
       ├─ Backups retained: 30 days
       ├─ Backup location: /backups/
       └─ BACKUP NOW (manual)


REPORTS & ANALYTICS
└─→ `/admin/reports`
    ├─ DAILY REPORT
    │  ├─ Appointments completed: 18
    │  ├─ New patients registered: 2
    │  ├─ Lab tests completed: 12
    │  ├─ Prescriptions issued: 7
    │  ├─ Invoices created: 5
    │  └─ Revenue collected: $2,150.00
    │
    ├─ MONTHLY REPORT
    │  ├─ Total appointments: 285
    │  ├─ New patients: 45
    │  ├─ Lab tests: 267
    │  ├─ Revenue: $54,300.00
    │  └─ Outstanding AR: $12,450.00
    │
    ├─ DOCTOR PERFORMANCE
    │  ├─ Dr. Sarah Patel: 87 appointments, 4.8★ satisfaction
    │  ├─ Dr. James Smith: 92 appointments, 4.9★ satisfaction
    │  └─ Dr. Emily Wilson: 78 appointments, 4.7★ satisfaction
    │
    └─ EXPORT REPORTS
       ├─ Format: PDF, Excel, CSV
       ├─ Date Range: Select (custom or preset)
       └─ DOWNLOAD


SYSTEM LOGS & AUDIT TRAIL
└─→ `/admin/logs`
    ├─ View all EMRClinicalEvent records
    ├─ Filter by event type (treatment_signed, emr_updated, etc.)
    ├─ Filter by date range
    ├─ Filter by user
    ├─ View who changed what and when
    ├─ Complete immutable audit trail
    └─ Export for compliance audits
```

---

## Data Model Relationships

```
                            ┌─────────────────┐
                            │     User        │
                            ├─────────────────┤
                            │ id (UUID)       │
                            │ email           │
                            │ role (enum)     │
                            │ is_verified     │
                            │ phone_number    │
                            └────────┬────────┘
                        ┌───────────┼───────────┐
                        │           │           │
                  ┌─────▼────┐  ┌──▼─────┐  ┌─▼───────┐
                  │ Patient  │  │ Doctor │  │ Others  │
                  │ Profile  │  │Profile │  └─────────┘
                  ├──────────┤  ├────────┤
                  │ (1:1)    │  │ (1:1)  │
                  │id,mrn    │  │id      │
                  │name,dob  │  │special │
                  │sex,blood │  │fee     │
                  │phone,add │  │lic_num │
                  │insurance │  └────────┘
                  └────┬─────┘
                       │
                    ┌──▼──────┐
                    │   EMR   │
                    ├─────────┤
                    │ (1:1)   │
                    │patient  │
                    │allergies│
                    │meds     │
                    │history  │
                    └────┬────┘
                    ┌────▼──────────────┐
                    │  Clinical Event   │
                    ├───────────────────┤
                    │ (1:N)             │
                    │ event_type        │
                    │ recorded_by       │
                    │ occurred_at       │
                    └───────────────────┘
    
    ┌──────────────┐                ┌────────────────┐
    │Appointment   │                │Lab Request     │
    ├──────────────┤                ├────────────────┤
    │ (Patient:N)  │                │ (Patient:N)    │
    │ (Doctor:1)   │                │ (Doctor:1)     │
    │ patient_id   │                │ patient_id     │
    │ doctor_id    │                │ requested_by   │
    │ status       │                │ priority       │
    │ scheduled_   │                │ status         │
    │ start/end    │                └────┬───────────┘
    └────┬─────────┘                     │
         │                          ┌────▼──────────┐
         │                          │Lab Request    │
         │                          │Test           │
         │                          ├───────────────┤
         │                          │ test_type     │
         │                          │ status        │
         │                          └────┬──────────┘
         │                               │
         │                          ┌────▼──────────┐
         │                          │Lab Result     │
         │                          ├───────────────┤
         │                          │ status        │
         │                          │ report_file   │
         │                          │ image_file    │
         │                          │ verified_by   │
         │                          └───────────────┘
         │
         └────┐────────────────────┐
              │                    │
         ┌────▼─────────────┐  ┌──▼──────────┐
         │Treatment Record  │  │Prescription │
         ├──────────────────┤  ├─────────────┤
         │ (Patient:N)      │  │(Patient:N)  │
         │ (Doctor:1)       │  │(Doctor:1)   │
         │ chief_complaint  │  │patient_id   │
         │ diagnosis        │  │doctor_id    │
         │ procedures       │  │status       │
         │ status (signed)  │  └──┬──────────┘
         │ signed_at        │     │
         └────┬─────────────┘     │
              │              ┌────▼──────────────┐
              │              │Prescription Item  │
              │              ├───────────────────┤
              │              │medication_name    │
              │              │strength           │
              │              │dosage             │
              │              │frequency          │
              │              │duration_days      │
              │              │refills            │
              │              └───────────────────┘
         
    ┌──────────────────┐
    │Invoice           │
    ├──────────────────┤
    │ (Patient:N)      │
    │ invoice_number   │
    │ amount           │
    │ status           │
    │ due_at           │
    └────┬─────────────┘
         │
         └──────────────┐
                  ┌─────▼────────────────┐
                  │Payment Transaction   │
                  ├──────────────────────┤
                  │ invoice_id           │
                  │ amount               │
                  │ method               │
                  │ status (succeeded)   │
                  │ processed_at         │
                  └──────────────────────┘
```

---

## State Transitions & Status Workflows

```
APPOINTMENT WORKFLOW
Scheduled → Checked In → Completed
    ↓
    → Cancelled

LAB REQUEST WORKFLOW
Requested → Accepted → In Progress → Result Ready
    ↓
    → Cancelled (at any stage)

LAB RESULT WORKFLOW
Preliminary → Final
(After manager verification)

TREATMENT RECORD WORKFLOW
Draft → Signed (locked, cannot edit)
Status: Draft | Signed | Amended | Cancelled

PRESCRIPTION WORKFLOW
Draft → Issued → Partially Fulfilled → Fulfilled
   ↓
   → Cancelled

INVOICE WORKFLOW
Pending → Paid
   ↓
   → Void

```

---

## System Entry Points & Dashboards

```
┌──────────────────────────────────────────────────────────┐
│             ROLE-BASED ENTRY POINTS                      │
└──────────────────────────────────────────────────────────┘

PATIENT
└─→ `/patient`
    ├─ Dashboard (metrics, alerts)
    ├─ `/patient/appointments` (book, view)
    ├─ `/patient/emr` (view medical history)
    ├─ `/patient/prescriptions` (view active meds)
    ├─ `/patient/lab-results` (view test results)
    └─ `/patient/payments` (view invoices, pay)

DOCTOR
└─→ `/doctor`
    ├─ Dashboard (schedule, tasks)
    ├─ `/doctor/schedule` (calendar view)
    ├─ `/doctor/patients` (patient list, select)
    ├─ `/doctor/treatments` (create/manage treatment records)
    ├─ `/doctor/prescriptions` (issue prescriptions)
    └─ `/doctor/lab-requests` (order tests)

LAB TECHNICIAN
└─→ `/lab`
    ├─ Dashboard (pending requests)
    ├─ `/lab/requests` (accept, start tests)
    └─ `/lab/results` (enter & verify results)

PHARMACIST
└─→ `/pharmacy`
    ├─ Dashboard (pending prescriptions)
    └─ (Currently disabled - ready for implementation)

ADMIN
└─→ `/admin`
    ├─ Dashboard (system overview)
    ├─ `/admin/users` (user management)
    ├─ `/admin/doctors` (doctor profiles)
    ├─ `/admin/patients` (patient registration)
    ├─ `/admin/system` (configuration)
    ├─ `/admin/reports` (analytics)
    └─ `/admin/logs` (audit trail)
```

---

*System Diagram Documentation - Dental Clinic Management System v1.0*
