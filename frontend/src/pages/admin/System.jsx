import StatusTable from "../../components/dashboard/StatusTable";
import PageHeader from "../../components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import {
  useAppointments,
  useInvoices,
  useLabRequests,
  usePrescriptions
} from "../../hooks/useAppData";
import { formatDateTime, formatMoney } from "../../utils/format";

export default function AdminSystem() {
  const appointments = useAppointments();
  const prescriptions = usePrescriptions();
  const labs = useLabRequests();
  const invoices = useInvoices();

  return (
    <>
      <PageHeader title="System operations" description="Cross-system operational tables for administrators." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Appointments" />
          <CardBody className="p-0">
            <StatusTable
              columns={[
                { key: "patient_name", label: "Patient" },
                { key: "doctor_name", label: "Doctor" },
                { key: "scheduled_start", label: "When", render: (row) => formatDateTime(row.scheduled_start) },
                { key: "status", label: "Status", status: true }
              ]}
              rows={appointments.data || []}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Prescriptions" />
          <CardBody className="p-0">
            <StatusTable
              columns={[
                { key: "patient_name", label: "Patient" },
                { key: "doctor_name", label: "Doctor" },
                { key: "status", label: "Status", status: true }
              ]}
              rows={prescriptions.data || []}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Diagnostic requests" />
          <CardBody className="p-0">
            <StatusTable
              columns={[
                { key: "patient_name", label: "Patient" },
                { key: "priority", label: "Priority" },
                { key: "status", label: "Status", status: true }
              ]}
              rows={labs.data || []}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Payments" />
          <CardBody className="p-0">
            <StatusTable
              columns={[
                { key: "invoice_number", label: "Invoice" },
                { key: "patient_name", label: "Patient" },
                { key: "amount", label: "Amount", render: (row) => formatMoney(row.amount) },
                { key: "status", label: "Status", status: true }
              ]}
              rows={invoices.data || []}
            />
          </CardBody>
        </Card>
      </div>
    </>
  );
}
