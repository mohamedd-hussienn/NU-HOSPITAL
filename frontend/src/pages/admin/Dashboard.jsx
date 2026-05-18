import { Activity, CalendarDays, CreditCard, Users } from "lucide-react";

import ClinicalTrendChart from "../../components/dashboard/ClinicalTrendChart";
import MetricCard from "../../components/dashboard/MetricCard";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import PageHeader from "../../components/layout/PageHeader";
import { useAppointments, useInvoices, useLabRequests, usePrescriptions } from "../../hooks/useAppData";
import { formatMoney } from "../../utils/format";

export default function AdminDashboard() {
  const appointments = useAppointments();
  const prescriptions = usePrescriptions();
  const labs = useLabRequests();
  const invoices = useInvoices();
  const revenue = (invoices.data || []).filter((item) => item.status === "paid").reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <>
      <PageHeader title="System overview" description="Operational view across clinic, diagnostics, and patient payments." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={CalendarDays} title="Appointments" value={appointments.data?.length || 0} />
        <MetricCard accent="bg-emerald-50 text-emerald-700" icon={Activity} title="Prescriptions" value={prescriptions.data?.length || 0} />
        <MetricCard accent="bg-amber-50 text-amber-700" icon={Users} title="Lab requests" value={labs.data?.length || 0} />
        <MetricCard accent="bg-sky-50 text-sky-700" icon={CreditCard} title="Paid invoices" value={formatMoney(revenue)} />
      </div>
      <div className="mt-6">
        <Card>
          <CardHeader title="Network activity" />
          <CardBody>
            <ClinicalTrendChart appointments={appointments.data} labRequests={labs.data} prescriptions={prescriptions.data} />
          </CardBody>
        </Card>
      </div>
    </>
  );
}
