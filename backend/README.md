# Healthcare Platform Backend

Production-oriented Django REST backend for a modular healthcare platform used by clinics, pharmacies, and diagnostic labs.

## Architecture

- `apps.clinic`: EMR, treatment records, appointments, doctor profiles, prescriptions.
- `apps.pharmacy`: medicine inventory, stock batches, prescription fulfillment, dispensed items.
- `apps.lab`: diagnostic requests, requested tests, uploaded results.
- `apps.patients`: patient demographics and registration.
- `apps.authentication`: JWT-authenticated users with healthcare roles.
- `common.services`: business workflows and cross-app integration rules.

## Core Workflow

1. Clinic registers a patient through `POST /api/v1/patients/`; this creates a patient demographics record and an EMR.
2. Doctor creates/signs a treatment record under `POST /api/v1/clinic/treatments/` and `POST /api/v1/clinic/treatments/{id}/sign/`.
3. Doctor issues a prescription from the signed treatment through `POST /api/v1/clinic/prescriptions/`; the pharmacy fulfillment record is created automatically.
4. Pharmacy verifies and fulfills through `GET /api/v1/pharmacy/fulfillments/{id}/verify_stock/` and `POST /api/v1/pharmacy/fulfillments/{id}/fulfill/`.
5. Doctor creates a lab request through `POST /api/v1/lab/requests/`.
6. Lab staff process and finalize results through `POST /api/v1/lab/results/` and `POST /api/v1/lab/results/{id}/finalize/`; final results append an EMR event.

## Run Locally

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The default local database is SQLite at `backend/db.sqlite3`. For PostgreSQL deployments, set `DB_ENGINE=django.db.backends.postgresql` plus the `DB_*` connection variables in the deployment environment.
