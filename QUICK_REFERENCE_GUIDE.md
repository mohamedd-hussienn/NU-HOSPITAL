# 🏥 DENTAL CLINIC SYSTEM - QUICK REFERENCE GUIDE

## API Endpoints Directory

### Authentication Endpoints
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| POST | `/auth/token/` | Obtain JWT tokens | Public | `{access_token, refresh_token}` |
| POST | `/auth/token/refresh/` | Refresh access token | Authenticated | `{access_token}` |
| POST | `/auth/token/verify/` | Verify token validity | Authenticated | `{token_verified: bool}` |
| GET | `/auth/users/me/` | Get current user profile | Authenticated | `{id, email, role, name}` |
| PATCH | `/auth/users/me/` | Update own profile | Authenticated | `{id, email, role, name}` |
| POST | `/auth/users/register/` | Patient self-registration | Public | `{id, email, username}` |

### User Management (Admin Only)
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/auth/users/` | List all users | Admin | `[{id, email, role, is_active}]` |
| POST | `/auth/users/` | Create new user | Admin | `{id, email, role}` |
| GET | `/auth/users/{id}/` | Get user details | Admin/Self | `{id, email, role, phone}` |
| PATCH | `/auth/users/{id}/` | Update user | Admin | `{id, email, role}` |
| DELETE | `/auth/users/{id}/` | Delete user | Admin | `{success: bool}` |

### Patient Management
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/patients/` | List patients | Admin/Doctor/Patient | `{results: [{id, name, mrn, dob}]}` |
| POST | `/patients/` | Register patient | Admin/Doctor | `{id, name, mrn, user_id}` |
| GET | `/patients/{id}/` | Get patient details | Admin/Doctor/Owner | `{id, name, dob, sex, insurance}` |
| PATCH | `/patients/{id}/` | Update patient info | Admin/Doctor/Owner | `{id, name, updated_at}` |
| DELETE | `/patients/{id}/` | Deactivate patient | Admin | `{success: bool}` |

### Doctor Management
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/clinic/doctors/` | List doctors | Public/Authenticated | `[{id, doctor_name, specialty_display, fee}]` |
| POST | `/clinic/doctors/` | Create doctor profile | Admin | `{id, doctor_name, specialty, license_number}` |
| GET | `/clinic/doctors/{id}/` | Get doctor details | Public | `{id, doctor_name, specialty_display, department}` |
| PATCH | `/clinic/doctors/{id}/` | Update doctor profile | Admin | `{id, doctor_name, updated_at}` |
| DELETE | `/clinic/doctors/{id}/` | Inactivate doctor | Admin | `{success: bool}` |

### Appointment Management
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/clinic/appointments/` | List appointments | All (role-filtered) | `[{id, doctor_name, scheduled_start, status}]` |
| POST | `/clinic/appointments/` | Book appointment | Patient/Admin/Doctor | `{id, patient, doctor, status: "Scheduled"}` |
| GET | `/clinic/appointments/{id}/` | Get appointment details | All (role-filtered) | `{id, doctor_name, reason, scheduled_start}` |
| PATCH | `/clinic/appointments/{id}/` | Update appointment | Admin/Doctor/Patient | `{id, status, updated_at}` |
| DELETE | `/clinic/appointments/{id}/` | Cancel appointment | Admin/Doctor/Patient | `{success: bool, status: "Cancelled"}` |

### EMR (Electronic Medical Records)
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/clinic/emrs/` | List EMRs | Doctor/Admin | `[{id, patient, allergies, medications}]` |
| POST | `/clinic/emrs/` | Create EMR | Admin/Doctor | `{id, patient_id, chronic_diseases: []}` |
| GET | `/clinic/emrs/{id}/` | Get EMR details | Role-filtered | `{id, patient, allergies, history, medications}` |
| PATCH | `/clinic/emrs/{id}/` | Update EMR | Admin/Doctor | `{id, updated_at, updated_by}` |

### Clinical Events (Audit Trail)
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/clinic/emr-events/` | List events | Role-filtered | `[{id, event_type, title, recorded_by, occurred_at}]` |
| POST | `/clinic/emr-events/` | Record event | Admin/Doctor | `{id, event_type, occurred_at}` |
| GET | `/clinic/emr-events/{id}/` | Get event details | Role-filtered | `{id, event_type, summary, source_id}` |

### Treatment Records
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/clinic/treatments/` | List treatments | Role-filtered | `[{id, doctor_name, diagnosis, status}]` |
| POST | `/clinic/treatments/` | Create treatment | Admin/Doctor | `{id, patient, doctor, status: "Draft"}` |
| GET | `/clinic/treatments/{id}/` | Get treatment | Role-filtered | `{id, chief_complaint, diagnosis, signed_at}` |
| PATCH | `/clinic/treatments/{id}/` | Update treatment | Admin/Doctor | `{id, diagnosis, updated_at}` |
| POST | `/clinic/treatments/{id}/sign/` | Sign treatment | Doctor/Admin | `{id, status: "Signed", signed_at}` |

### Prescriptions
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/clinic/prescriptions/` | List prescriptions | Role-filtered | `[{id, patient, doctor, status, issued_at}]` |
| POST | `/clinic/prescriptions/` | Issue prescription | Doctor/Admin | `{id, patient_id, status: "Issued", issued_at}` |
| GET | `/clinic/prescriptions/{id}/` | Get prescription | Role-filtered | `{id, medications: [{name, dosage, frequency}]}` |
| PATCH | `/clinic/prescriptions/{id}/` | Update prescription | Doctor/Admin | `{id, status, updated_at}` |

### Lab Requests
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/lab/requests/` | List requests | Lab/Doctor/Admin | `[{id, patient, priority, status}]` |
| POST | `/lab/requests/` | Create lab request | Doctor/Admin | `{id, patient_id, status: "Requested", requested_at}` |
| GET | `/lab/requests/{id}/` | Get request | Lab/Doctor/Admin | `{id, tests: [{test_type, status}]}` |
| PATCH | `/lab/requests/{id}/` | Update request | Lab/Admin | `{id, status, updated_at}` |
| POST | `/lab/requests/{id}/accept/` | Accept request | Lab/Admin | `{id, status: "Accepted", accepted_at}` |
| POST | `/lab/requests/{id}/start/` | Start testing | Lab/Admin | `{id, status: "In Progress"}` |

### Lab Results
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/lab/results/` | List results | Role-filtered | `[{id, request, status, released_at}]` |
| POST | `/lab/results/` | Record result | Lab/Admin | `{id, status: "Preliminary", report_file}` |
| GET | `/lab/results/{id}/` | Get result | Role-filtered | `{id, summary, report_file, image_file}` |
| PATCH | `/lab/results/{id}/` | Update result | Lab/Admin | `{id, status, verified_by}` |

### Invoices & Payments
| Method | Endpoint | Purpose | Role | Returns |
|--------|----------|---------|------|---------|
| GET | `/payments/invoices/` | List invoices | Admin/Patient (own) | `[{id, invoice_number, amount, status}]` |
| POST | `/payments/invoices/` | Create invoice | Admin | `{id, invoice_number, status: "Pending"}` |
| GET | `/payments/invoices/{id}/` | Get invoice | Admin/Owner | `{id, amount, due_at, paid_at}` |
| PATCH | `/payments/invoices/{id}/` | Update invoice | Admin | `{id, status, updated_at}` |
| POST | `/payments/invoices/{id}/pay/` | Pay invoice | Patient/Admin | `{id, status: "Paid", paid_at}` |
| GET | `/payments/transactions/` | List transactions | Role-filtered | `[{id, invoice, amount, status}]` |
| GET | `/payments/transactions/{id}/` | Get transaction | Role-filtered | `{id, amount, method, processed_at}` |

---

## Frontend Pages & Routes Reference

### Public Routes
| Route | Component | Purpose | Access |
|-------|-----------|---------|--------|
| `/login` | Login | User authentication | Public |
| `/register` | Register | Patient self-registration | Public |
| `/` | Dashboard Redirect | Route to role dashboard | After login |

### Patient Routes (`/patient`)
| Route | Component | Purpose |
|-------|-----------|---------|
| `/patient` | Dashboard | Overview, metrics, alerts |
| `/patient/appointments` | Appointments | Book, view, manage |
| `/patient/emr` | EMR Viewer | View medical history |
| `/patient/prescriptions` | Prescriptions | View active medications |
| `/patient/lab-results` | Lab Results | View test results |
| `/patient/payments` | Payments | View invoices, pay bills |

### Doctor Routes (`/doctor`)
| Route | Component | Purpose |
|-------|-----------|---------|
| `/doctor` | Dashboard | Schedule, pending tasks |
| `/doctor/schedule` | Schedule Calendar | View appointments |
| `/doctor/patients` | Patient List | Select, view history |
| `/doctor/treatments` | Treatments | Create/manage records |
| `/doctor/prescriptions` | Prescriptions | Issue medications |
| `/doctor/lab-requests` | Lab Requests | Order tests |

### Lab Routes (`/lab`)
| Route | Component | Purpose |
|-------|-----------|---------|
| `/lab` | Dashboard | Overview, pending tests |
| `/lab/requests` | Requests | Accept, start testing |
| `/lab/results` | Results | Enter, verify results |

### Admin Routes (`/admin`)
| Route | Component | Purpose |
|-------|-----------|---------|
| `/admin` | Dashboard | System overview |
| `/admin/users` | Users | CRUD user management |
| `/admin/doctors` | Doctors | Manage doctor profiles |
| `/admin/patients` | Patients | Register, manage patients |
| `/admin/system` | Settings | System configuration |
| `/admin/reports` | Reports | Analytics & reporting |
| `/admin/logs` | Logs | Audit trail |

---

## Common Use Cases - Quick Start

### Use Case 1: Patient Books Appointment
```
1. Patient navigates to /patient/appointments
2. Clicks "Book appointment"
3. Selects specialty (e.g., "Orthodontics")
4. System loads doctors with that specialty
5. Selects doctor (e.g., "Dr. James Smith")
6. Picks date/time (e.g., "2026-05-25 14:30")
7. Enters reason (e.g., "Teeth alignment")
8. Clicks "Book appointment"
9. System validates and creates appointment
10. Appointment appears in "My appointments" list
11. Doctor receives notification
Status: Appointment created with status "Scheduled"
```

### Use Case 2: Doctor Creates Treatment Record
```
1. Doctor navigates to /doctor/treatments
2. Completes patient examination
3. Clicks "Create Treatment Record"
4. Fills form:
   - Chief complaint: "Lower molar pain"
   - Diagnosis: "Cavitated caries"
   - Procedures: "Class II amalgam restoration"
   - Doctor notes: Detailed findings
5. Saves as Draft
6. Reviews and makes edits
7. Clicks "Sign Treatment Record"
8. System locks record (read-only)
9. EMR updated with visit info
Status: Treatment record signed and audited
```

### Use Case 3: Doctor Orders Lab Tests
```
1. Doctor navigates to /doctor/lab-requests
2. Clicks "New Lab Request"
3. Selects patient
4. Adds tests:
   - CBC (Complete Blood Count)
   - Panoramic X-ray
5. Sets priority (Routine)
6. Submits request
7. Lab technician notified
Status: Lab request created, awaiting lab acceptance
```

### Use Case 4: Lab Technician Enters Results
```
1. Lab tech navigates to /lab/results
2. Selects test to report on
3. Enters result data:
   - Test name: "CBC"
   - Values: All normal
   - Status: "Preliminary"
4. Uploads PDF report
5. Saves
6. Lab manager reviews
7. Manager clicks "Verify & Release"
8. Status: "Final"
9. Patient notified
Status: Results available to patient and doctor
```

### Use Case 5: Admin Creates Invoice
```
1. Admin navigates to /admin
2. Goes to Payments section
3. Clicks "Create Invoice"
4. Selects patient
5. Enters description: "Root canal + post & core"
6. Enters amount: "$1,200.00"
7. Sets due date
8. Creates invoice
9. Invoice sent to patient
10. Patient can view and pay
Status: Invoice created, awaiting payment
```

### Use Case 6: Patient Pays Invoice
```
1. Patient navigates to /patient/payments
2. Views pending invoices
3. Clicks "Pay" on invoice
4. Enters payment details
5. Processes payment
6. Receipt generated
7. Invoice marked as "Paid"
Status: Payment recorded, AR updated
```

---

## User Roles & Capabilities Matrix

### Patient
- ✓ View own appointments
- ✓ Book new appointments
- ✓ Cancel own appointments
- ✓ View own EMR
- ✓ View own prescriptions
- ✓ View own lab results
- ✓ View own invoices
- ✓ Pay own invoices
- ✗ View other patients' data
- ✗ Create prescriptions
- ✗ Order lab tests

### Doctor
- ✓ View own appointments
- ✓ View own patients' appointments
- ✓ Update appointment status
- ✓ View own patients' EMR
- ✓ Create/update treatment records
- ✓ Sign treatment records
- ✓ Create/update EMR
- ✓ Issue prescriptions
- ✓ Order lab tests
- ✓ View lab results for own patients
- ✗ View all patients (only assigned)
- ✗ Create users
- ✗ Void invoices

### Lab Technician
- ✓ View all lab requests
- ✓ Accept lab requests
- ✓ Start testing
- ✓ Enter test results
- ✓ Upload images/reports
- ✓ Verify results (preliminary → final)
- ✗ Create lab requests
- ✗ Access patient medical history
- ✗ Create prescriptions
- ✗ Manage invoices

### Pharmacist
- ✓ View all prescriptions
- ✓ Mark prescriptions as fulfilled
- ✓ Track refills
- ✗ Create prescriptions
- ✗ Issue prescriptions
- ✗ Manage appointments

### Admin
- ✓ Full system access
- ✓ Create/manage all users
- ✓ Create doctor profiles
- ✓ Register patients
- ✓ Create/void invoices
- ✓ View all records
- ✓ Configure system settings
- ✓ View audit logs
- ✓ Generate reports
- ✓ Manage system backups

---

## Data Model Quick Reference

| Model | Fields | Key Relationships |
|-------|--------|------------------|
| **User** | id, email, role, password, phone, is_verified | ← Patient, Doctor, Created-by |
| **Patient** | id, user_id, mrn, name, dob, sex, blood_type, insurance | ← Appointments, EMR, Invoices |
| **DoctorProfile** | id, user_id, license_number, specialty, department, fee | ← Appointments, Treatments, Prescriptions |
| **Appointment** | id, patient_id, doctor_id, scheduled_start/end, status, reason | ← TreatmentRecord |
| **EMR** | id, patient_id, allergies, medications, chronic_diseases, history | ← Clinical Events, Patient |
| **TreatmentRecord** | id, patient_id, doctor_id, chief_complaint, diagnosis, status, signed_at | ← Appointment, EMR |
| **Prescription** | id, patient_id, doctor_id, treatment_id, status, issued_at | → Prescription Items |
| **PrescriptionItem** | id, prescription_id, medication_name, strength, dosage, frequency | ← Prescription |
| **LabRequest** | id, patient_id, doctor_id, priority, status, requested_at | → LabRequestTest, LabResult |
| **LabRequestTest** | id, request_id, test_type, status | ← LabResult |
| **LabResult** | id, request_id, test_id, status, report_file, image_file, verified_by | ← LabRequest |
| **Invoice** | id, patient_id, invoice_number, amount, status, due_at, paid_at | → PaymentTransaction |
| **PaymentTransaction** | id, invoice_id, amount, method, status, processed_at | ← Invoice |

---

## Common Workflows Checklist

### ✓ Patient Registration Workflow
- [ ] Patient navigates to `/register`
- [ ] Fills registration form
- [ ] Email verification (optional)
- [ ] Account created
- [ ] Can login and access `/patient` dashboard

### ✓ Appointment Workflow
- [ ] Patient selects specialty
- [ ] Patient selects doctor
- [ ] Patient picks date/time
- [ ] Appointment created (status: Scheduled)
- [ ] Doctor views in schedule
- [ ] Patient arrives → Doctor marks Checked In
- [ ] Doctor treats patient
- [ ] Doctor creates treatment record
- [ ] Patient marks Completed
- [ ] Treatment record appears in patient's history

### ✓ Clinical Documentation Workflow
- [ ] Doctor completes examination
- [ ] Doctor creates treatment record
- [ ] Fills chief complaint, diagnosis, procedures
- [ ] Saves as Draft (editable)
- [ ] Reviews treatment record
- [ ] Doctor signs record (locked)
- [ ] EMR updated with visit
- [ ] Clinical event logged for audit trail

### ✓ Lab Testing Workflow
- [ ] Doctor orders lab tests
- [ ] Lab receives request (status: Requested)
- [ ] Lab accepts request
- [ ] Lab performs tests
- [ ] Lab technician enters results
- [ ] Lab manager verifies results
- [ ] Results released (status: Final)
- [ ] Patient notified
- [ ] Patient views results in `/patient/lab-results`
- [ ] Doctor reviews results

### ✓ Prescription Workflow
- [ ] Doctor issues prescription (status: Issued)
- [ ] Prescription items stored (medication, dosage, frequency)
- [ ] Patient receives notification
- [ ] Patient views in `/patient/prescriptions`
- [ ] Pharmacist fulfills prescription
- [ ] Status: Partially Fulfilled → Fulfilled
- [ ] Track refills available

### ✓ Billing & Payment Workflow
- [ ] Admin creates invoice (status: Pending)
- [ ] Invoice includes service description and amount
- [ ] Patient notified of invoice
- [ ] Patient views in `/patient/payments`
- [ ] Patient pays invoice
- [ ] Payment recorded (status: Succeeded)
- [ ] Invoice marked Paid
- [ ] Payment receipt generated

---

## System Status Codes & Meanings

### Appointment Status
| Status | Meaning |
|--------|---------|
| Scheduled | Appointment booked, waiting for visit |
| Checked In | Patient arrived, visit starting |
| Completed | Appointment finished, treatment done |
| Cancelled | Appointment cancelled |
| No Show | Patient didn't arrive |

### Treatment Record Status
| Status | Meaning |
|--------|---------|
| Draft | Being created, editable |
| Signed | Finalized by doctor, locked |
| Amended | Corrected after signing |
| Cancelled | No longer valid |

### Lab Request Status
| Status | Meaning |
|--------|---------|
| Requested | Just ordered, awaiting lab |
| Accepted | Lab has accepted |
| In Progress | Tests being performed |
| Result Ready | Results entered, verified |
| Cancelled | Request cancelled |

### Lab Result Status
| Status | Meaning |
|--------|---------|
| Preliminary | Entered, awaiting verification |
| Final | Verified, released to patient |
| Amended | Corrected after release |

### Prescription Status
| Status | Meaning |
|--------|---------|
| Draft | Being created |
| Issued | Finalized, sent to patient |
| Partially Fulfilled | Some medications dispensed |
| Fulfilled | All medications dispensed |
| Cancelled | No longer valid |

### Invoice Status
| Status | Meaning |
|--------|---------|
| Pending | Created, awaiting payment |
| Paid | Payment received |
| Void | Cancelled, no longer owed |

---

## Error Handling & Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| 401 Unauthorized | Invalid/expired token | Login again, token refresh |
| 403 Forbidden | User lacks permission | Check role, ensure correct user |
| 404 Not Found | Resource doesn't exist | Verify ID, resource may be deleted |
| 409 Conflict | Resource conflict (duplicate, overlap) | Check for existing appointment, duplicate email |
| 422 Validation Error | Invalid input data | Check required fields, data format |
| 500 Server Error | Backend error | Contact admin, check server logs |

---

## Performance Tips

### Frontend Optimization
- ✓ Use React Query for caching API responses
- ✓ Implement pagination for large lists
- ✓ Lazy load images (lab photos, scans)
- ✓ Use localStorage for user preferences

### Backend Optimization
- ✓ Use `select_related()` and `prefetch_related()` for DB queries
- ✓ Add indexes on frequently searched fields (date, status, user_id)
- ✓ Implement API rate limiting for security
- ✓ Use database connection pooling for production

### Database Optimization
- ✓ Regular backups (daily recommended)
- ✓ Archive old records (>7 years based on retention policy)
- ✓ Monitor database size and performance
- ✓ Use UUID primary keys (already done)

---

## Security Best Practices

✓ **Authentication**: JWT tokens with expiration  
✓ **Authorization**: Role-based access control  
✓ **Data Protection**: UUID IDs (no sequential guessing)  
✓ **Audit Trail**: All changes logged in EMRClinicalEvent  
✓ **Encryption**: Use HTTPS in production  
✓ **Password Policy**: Strong password requirements  
✓ **Token Refresh**: Automatic token refresh prevents session hijacking  
✓ **Email Verification**: Optional but recommended  

---

## Compliance & Regulations

This system is designed with healthcare compliance in mind:

✓ **HIPAA Ready** (US healthcare privacy)  
✓ **GDPR Ready** (EU data protection)  
✓ **Audit Trail**: Complete logging for compliance audits  
✓ **Data Retention**: Configurable retention periods  
✓ **Access Control**: Role-based permissions  
✓ **Patient Consent**: Transparent data usage  
✓ **Data Encryption**: Ready for SSL/TLS  

---

## Support & Troubleshooting

### Common Issues

**Issue**: Specialty dropdown empty on appointment booking  
**Solution**: Ensure doctors exist in database with populated specialty field
```bash
python manage.py shell
>>> from apps.clinic.models import DoctorProfile
>>> DoctorProfile.objects.count()  # Check count
>>> DoctorProfile.objects.values_list('user__full_name', 'specialty')
```

**Issue**: Cannot access patient's EMR  
**Solution**: Verify user is doctor assigned to patient or is admin
```
Permission check: User role + resource ownership
```

**Issue**: Lab results not showing for patient  
**Solution**: Check result status is "Final" (Preliminary won't show to patient)

**Issue**: Token expired, session lost  
**Solution**: Frontend automatically refreshes token, or login again

---

## Contact & Documentation

📚 **Full Workflow Documentation**: [CLINIC_SYSTEM_WORKFLOW.md](CLINIC_SYSTEM_WORKFLOW.md)  
📊 **System Architecture Diagrams**: [SYSTEM_ARCHITECTURE_DIAGRAMS.md](SYSTEM_ARCHITECTURE_DIAGRAMS.md)  
📖 **API Documentation**: Auto-generated at `/api/schema/`  
🛠️ **Backend Code**: `backend/` directory  
🎨 **Frontend Code**: `frontend/` directory  

---

*Quick Reference Guide - Dental Clinic Management System v1.0*
*Last Updated: May 18, 2026*
