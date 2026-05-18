import { useMutation, useQueryClient } from "@tanstack/react-query";

import { clinicApi } from "../../api/clinic";
import StatusTable from "../../components/dashboard/StatusTable";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import { Card, CardBody } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { useAppointments } from "../../hooks/useAppData";
import { apiErrorMessage } from "../../utils/api";
import { formatDateTime } from "../../utils/format";

export default function DoctorSchedule() {
  const queryClient = useQueryClient();
  const appointments = useAppointments();
  const mutation = useMutation({
    mutationFn: ({ id, status }) => clinicApi.updateAppointment(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["appointments"] })
  });

  return (
    <>
      <PageHeader title="Schedule" description="Move appointments through the clinical queue." />
      {mutation.error && <Notice tone="rose">{apiErrorMessage(mutation.error)}</Notice>}
      <Card>
        <CardBody className="p-0">
          <StatusTable
            columns={[
              { key: "patient_name", label: "Patient" },
              { key: "scheduled_start", label: "When", render: (row) => formatDateTime(row.scheduled_start) },
              { key: "reason", label: "Reason" },
              { key: "status", label: "Status", status: true },
              {
                key: "actions",
                label: "Actions",
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <Button loading={mutation.isPending} onClick={() => mutation.mutate({ id: row.id, status: "checked_in" })} variant="subtle">
                      Check in
                    </Button>
                    <Button loading={mutation.isPending} onClick={() => mutation.mutate({ id: row.id, status: "completed" })} variant="secondary">
                      Complete
                    </Button>
                  </div>
                )
              }
            ]}
            emptyTitle="No scheduled appointments"
            rows={appointments.data || []}
          />
        </CardBody>
      </Card>
    </>
  );
}
