import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { labApi } from "../../api/lab";
import StatusTable from "../../components/dashboard/StatusTable";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import { Field, Input, Select, Textarea } from "../../components/ui/Field";
import Notice from "../../components/ui/Notice";
import { useLabRequests, useLabResults } from "../../hooks/useAppData";
import { apiErrorMessage } from "../../utils/api";
import { formatDateTime } from "../../utils/format";

export default function LabResults() {
  const queryClient = useQueryClient();
  const requests = useLabRequests();
  const results = useLabResults();
  const form = useForm({
    defaultValues: { request: "", test: "", result_title: "", summary: "", detailed_report: "", abnormal_flag: false, status: "preliminary" }
  });
  const selectedRequest = (requests.data || []).find((item) => item.id === form.watch("request"));
  const tests = useMemo(() => selectedRequest?.tests || [], [selectedRequest]);

  const createMutation = useMutation({
    mutationFn: (values) => {
      const payload = new FormData();
      payload.append("request", values.request);
      if (values.test) payload.append("test", values.test);
      payload.append("result_title", values.result_title);
      payload.append("summary", values.summary);
      payload.append("detailed_report", values.detailed_report || "");
      payload.append("abnormal_flag", values.abnormal_flag ? "true" : "false");
      payload.append("status", values.status);
      const report = values.report_file?.[0];
      const image = values.image_file?.[0];
      if (report) payload.append("report_file", report);
      if (image) payload.append("image_file", image);
      return labApi.createResult(payload);
    },
    onSuccess: () => {
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["lab-results"] });
      queryClient.invalidateQueries({ queryKey: ["lab-requests"] });
      queryClient.invalidateQueries({ queryKey: ["emrs"] });
    }
  });
  const finalizeMutation = useMutation({
    mutationFn: labApi.finalizeResult,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lab-results"] });
      queryClient.invalidateQueries({ queryKey: ["lab-requests"] });
    }
  });

  return (
    <>
      <PageHeader title="Upload results" description="Attach reports or images, release final results, and update the clinic EMR timeline." />
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader title="New result" />
          <CardBody>
            <form className="space-y-4" onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}>
              {createMutation.error && <Notice tone="rose">{apiErrorMessage(createMutation.error)}</Notice>}
              <Field label="Request">
                <Select {...form.register("request", { required: true })}>
                  <option value="">Select request</option>
                  {(requests.data || []).map((item) => (
                    <option key={item.id} value={item.id}>{item.patient_name} · {item.priority}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Test">
                <Select {...form.register("test")}>
                  <option value="">Overall request</option>
                  {tests.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Result title">
                <Input {...form.register("result_title", { required: true })} />
              </Field>
              <Field label="Summary">
                <Textarea {...form.register("summary", { required: true })} />
              </Field>
              <Field label="Detailed report">
                <Textarea {...form.register("detailed_report")} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Report file">
                  <Input {...form.register("report_file")} type="file" />
                </Field>
                <Field label="Image file">
                  <Input {...form.register("image_file")} accept="image/*" type="file" />
                </Field>
              </div>
              <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm font-medium text-slate-700">
                <input className="h-4 w-4 rounded border-slate-300 text-clinic-600" type="checkbox" {...form.register("abnormal_flag")} />
                Mark abnormal
              </label>
              <Field label="Status">
                <Select {...form.register("status")}>
                  <option value="preliminary">Preliminary</option>
                  <option value="final">Final</option>
                </Select>
              </Field>
              <Button className="w-full" loading={createMutation.isPending} type="submit">Upload result</Button>
            </form>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Results" />
          <CardBody className="p-0">
            {finalizeMutation.error && <Notice tone="rose">{apiErrorMessage(finalizeMutation.error)}</Notice>}
            <StatusTable
              columns={[
                { key: "patient_name", label: "Patient" },
                { key: "result_title", label: "Result" },
                { key: "released_at", label: "Released", render: (row) => formatDateTime(row.released_at || row.created_at) },
                { key: "status", label: "Status", status: true },
                {
                  key: "actions",
                  label: "Actions",
                  render: (row) =>
                    row.status !== "final" ? (
                      <Button loading={finalizeMutation.isPending} onClick={() => finalizeMutation.mutate(row.id)} variant="subtle">
                        Finalize
                      </Button>
                    ) : (
                      "Final"
                    )
                }
              ]}
              emptyTitle="No results uploaded"
              rows={results.data || []}
            />
          </CardBody>
        </Card>
      </div>
    </>
  );
}
