import { FileCheck2, ScanLine, TimerReset } from "lucide-react";

import MetricCard from "../../components/dashboard/MetricCard";
import StatusTable from "../../components/dashboard/StatusTable";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import PageHeader from "../../components/layout/PageHeader";
import { useLabRequests, useLabResults } from "../../hooks/useAppData";
import { formatDateTime } from "../../utils/format";

export default function LabDashboard() {
  const requests = useLabRequests();
  const results = useLabResults();
  const pending = (requests.data || []).filter((item) => ["requested", "accepted", "in_progress"].includes(item.status));

  return (
    <>
      <PageHeader title="Diagnostic lab dashboard" description="Lab, x-ray, and imaging requests moving from intake to final result." />
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard icon={ScanLine} title="Requests" value={requests.data?.length || 0} />
        <MetricCard accent="bg-amber-50 text-amber-700" icon={TimerReset} title="In progress" value={pending.length} />
        <MetricCard accent="bg-emerald-50 text-emerald-700" icon={FileCheck2} title="Results" value={results.data?.length || 0} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Request queue" />
          <CardBody className="p-0">
            <StatusTable
              columns={[
                { key: "patient_name", label: "Patient" },
                { key: "priority", label: "Priority" },
                { key: "requested_at", label: "Requested", render: (row) => formatDateTime(row.requested_at) },
                { key: "status", label: "Status", status: true }
              ]}
              emptyTitle="No requests"
              rows={requests.data || []}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Released results" />
          <CardBody className="p-0">
            <StatusTable
              columns={[
                { key: "patient_name", label: "Patient" },
                { key: "result_title", label: "Result" },
                { key: "released_at", label: "Released", render: (row) => formatDateTime(row.released_at || row.created_at) },
                { key: "status", label: "Status", status: true }
              ]}
              emptyTitle="No results"
              rows={results.data || []}
            />
          </CardBody>
        </Card>
      </div>
    </>
  );
}
