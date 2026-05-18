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
import { useLabRequests, useTreatments } from "../../hooks/useAppData";
import { apiErrorMessage } from "../../utils/api";
import { formatDateTime } from "../../utils/format";

export default function DoctorLabRequests() {
  const queryClient = useQueryClient();

  const treatments = useTreatments();
  const requests = useLabRequests();

  const availableTreatments = useMemo(
    () => treatments.data || [],
    [treatments.data]
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState,
    reset
  } = useForm({
    defaultValues: {
      treatment_record: "",
      priority: "routine",
      test_type: "xray",
      name: "",
      body_site: "",
      clinical_notes: ""
    }
  });

  const selectedTreatmentId = watch("treatment_record");

  const selectedTreatment = availableTreatments.find(
    (item) => String(item.id) === String(selectedTreatmentId)
  );

  const quickTemplates = [
    {
      label: "Periapical X-Ray",
      values: {
        test_type: "xray",
        name: "Periapical Radiograph",
        body_site: "Affected Tooth",
        clinical_notes:
          "Detailed assessment of tooth root, periapical region, and surrounding alveolar bone."
      }
    },

    {
      label: "Bitewing",
      values: {
        test_type: "xray",
        name: "Bitewing Radiograph",
        body_site: "Posterior Dentition",
        clinical_notes:
          "Evaluate interproximal caries, restorations, and periodontal bone levels."
      }
    },

    {
      label: "Panoramic OPG",
      values: {
        test_type: "xray",
        name: "Orthopantomogram (OPG)",
        body_site: "Maxillofacial Region",
        clinical_notes:
          "Comprehensive panoramic evaluation of dentition, jaw structures, and impacted teeth."
      }
    },

    {
      label: "CBCT Scan",
      values: {
        test_type: "ct_scan",
        name: "Cone Beam Computed Tomography (CBCT)",
        body_site: "Maxillofacial Region",
        clinical_notes:
          "High-resolution 3D imaging for implant planning, endodontic assessment, or surgical evaluation."
      }
    },

    {
      label: "TMJ MRI",
      values: {
        test_type: "mri",
        name: "Temporomandibular Joint (TMJ) MRI",
        body_site: "Temporomandibular Joint",
        clinical_notes:
          "Assess TMJ disc position, inflammation, and associated soft tissue abnormalities."
      }
    },

    {
      label: "Oral Biopsy",
      values: {
        test_type: "blood_test",
        name: "Histopathological Examination of Oral Lesion",
        body_site: "Oral Mucosa",
        clinical_notes:
          "Histopathological evaluation of suspicious oral mucosal lesion."
      }
    },

    {
      label: "Microbiology",
      values: {
        test_type: "blood_test",
        name: "Oral Microbiology Culture & Sensitivity",
        body_site: "Oral Cavity",
        clinical_notes:
          "Identify causative microorganisms and determine antimicrobial sensitivity."
      }
    }
  ];

  const applyTemplate = (template) => {
    Object.entries(template.values).forEach(([key, value]) => {
      setValue(key, value);
    });
  };

  const mutation = useMutation({
    mutationFn: (values) =>
      labApi.createRequest({
        treatment_record: values.treatment_record,
        priority: values.priority,
        clinical_notes: values.clinical_notes,

        tests: [
          {
            test_type: values.test_type,
            name: values.name,
            specimen_type: "",
            body_site: values.body_site,
            instructions: ""
          }
        ]
      }),

    onSuccess: () => {
      reset();

      queryClient.invalidateQueries({
        queryKey: ["lab-requests"]
      });
    }
  });

  return (
    <>
      <PageHeader
        title="Lab Requests"
        description="Request laboratory and diagnostic tests directly from treatment records."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        {/* LEFT SIDE */}
        <Card>
          <CardHeader title="Create Lab Request" />

          <CardBody>
            <form
              className="space-y-5"
              onSubmit={handleSubmit((values) =>
                mutation.mutate(values)
              )}
            >
              {mutation.error && (
                <Notice tone="rose">
                  {apiErrorMessage(mutation.error)}
                </Notice>
              )}

              {/* TREATMENT RECORD */}
              <Field
                label="Treatment Record"
                error={formState.errors.treatment_record?.message}
              >
                <Select
                  {...register("treatment_record", {
                    required: "Treatment record is required"
                  })}
                  error={formState.errors.treatment_record}
                >
                  <option value="">Select treatment record</option>

                  {availableTreatments.map((record) => (
                    <option key={record.id} value={record.id}>
                      {record.patient_name} • {record.chief_complaint}
                    </option>
                  ))}
                </Select>
              </Field>

              {/* PATIENT PREVIEW */}
              {selectedTreatment && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-semibold text-slate-800">
                    {selectedTreatment.patient_name}
                  </div>

                  <div className="mt-1 text-sm text-slate-500">
                    {selectedTreatment.chief_complaint}
                  </div>
                </div>
              )}

              {/* QUICK TEMPLATES */}
              <div>
                <div className="mb-2 text-sm font-medium text-slate-700">
                  Quick Diagnostic Templates
                </div>

                <div className="flex flex-wrap gap-2">
                  {quickTemplates.map((template) => (
                    <button
                      key={template.label}
                      type="button"
                      onClick={() => applyTemplate(template)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm transition hover:bg-slate-100"
                    >
                      {template.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* PRIORITY + TEST TYPE */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Priority">
                  <Select {...register("priority")}>
                    <option value="routine">Routine</option>
                    <option value="urgent">Urgent</option>
                    <option value="stat">STAT</option>
                  </Select>
                </Field>

                <Field label="Investigation Type">
                  <Select {...register("test_type")}>
                    <option value="xray">X-Ray</option>
                    <option value="ct_scan">CT Scan</option>
                    <option value="mri">MRI</option>
                    <option value="ultrasound">Ultrasound</option>
                    <option value="blood_test">Laboratory Test</option>
                  </Select>
                </Field>
              </div>

              {/* TEST NAME */}
              <Field
                label="Investigation Name"
                error={formState.errors.name?.message}
              >
                <Input
                  placeholder="Enter investigation name"
                  {...register("name", {
                    required: "Investigation name is required"
                  })}
                  error={formState.errors.name}
                />
              </Field>

              {/* BODY SITE */}
              <Field label="Body Site">
                <Input
                  placeholder="Ex: Maxillofacial Region"
                  {...register("body_site")}
                />
              </Field>

              {/* NOTES */}
              <Field label="Clinical Notes">
                <Textarea
                  rows={4}
                  placeholder="Provide relevant clinical information..."
                  {...register("clinical_notes")}
                />
              </Field>

              <Button
                className="w-full rounded-2xl"
                loading={mutation.isPending}
                type="submit"
              >
                Send Lab Request
              </Button>
            </form>
          </CardBody>
        </Card>

        {/* RIGHT SIDE */}
        <Card>
          <CardHeader title="Recent Lab Requests" />

          <CardBody className="p-0">
            <StatusTable
              columns={[
                {
                  key: "patient_name",
                  label: "Patient"
                },
                {
                  key: "priority",
                  label: "Priority"
                },
                {
                  key: "requested_at",
                  label: "Requested",
                  render: (row) =>
                    formatDateTime(row.requested_at)
                },
                {
                  key: "status",
                  label: "Status",
                  status: true
                }
              ]}
              emptyTitle="No lab requests found"
              rows={requests.data || []}
            />
          </CardBody>
        </Card>
      </div>
    </>
  );
}