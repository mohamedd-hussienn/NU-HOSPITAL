import { useMutation, useQueryClient } from "@tanstack/react-query";

import { labApi } from "../../api/lab";
import StatusTable from "../../components/dashboard/StatusTable";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import { Card, CardBody } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { useLabRequests } from "../../hooks/useAppData";
import { apiErrorMessage } from "../../utils/api";
import { formatDateTime } from "../../utils/format";

export default function LabRequests() {
  const queryClient = useQueryClient();
  const requests = useLabRequests();
  const acceptMutation = useMutation({
    mutationFn: labApi.acceptRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lab-requests"] })
  });
  const startMutation = useMutation({
    mutationFn: labApi.startRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lab-requests"] })
  });

  return (
    <>
      <PageHeader title="Lab and X-Ray requests" description="Accept and start diagnostic work from clinic requests." />
      {(acceptMutation.error || startMutation.error) && <Notice tone="rose">{apiErrorMessage(acceptMutation.error || startMutation.error)}</Notice>}
      <Card>
        <CardBody className="p-0">
          <StatusTable
            columns={[
              { key: "patient_name", label: "Patient" },
              { key: "requested_by_name", label: "Doctor" },
              { key: "priority", label: "Priority" },
              { key: "requested_at", label: "Requested", render: (row) => formatDateTime(row.requested_at) },
              { key: "status", label: "Status", status: true },
              {
                key: "actions",
                label: "Actions",
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <Button loading={acceptMutation.isPending} onClick={() => acceptMutation.mutate(row.id)} variant="subtle">
                      Accept
                    </Button>
                    <Button loading={startMutation.isPending} onClick={() => startMutation.mutate(row.id)} variant="secondary">
                      Start
                    </Button>
                  </div>
                )
              }
            ]}
            emptyTitle="No lab requests"
            rows={requests.data || []}
          />
        </CardBody>
      </Card>
    </>
  );
}
