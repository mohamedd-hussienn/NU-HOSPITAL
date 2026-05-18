import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { createUser, listUsers } from "../../api/auth";
import StatusTable from "../../components/dashboard/StatusTable";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import { Field, Input, Select } from "../../components/ui/Field";
import Notice from "../../components/ui/Notice";
import { apiErrorMessage, unwrapList } from "../../utils/api";
import { formatDate, humanize } from "../../utils/format";

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const users = useQuery({ queryKey: ["users"], queryFn: () => listUsers().then(unwrapList) });
  const form = useForm({
    defaultValues: { username: "", email: "", password: "", first_name: "", last_name: "", role: "patient", specialty: "general_dentistry", phone_number: "", is_active: true, is_verified: true }
  });
  const role = form.watch("role");
  const mutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["users"] });
    }
  });

  return (
    <>
      <PageHeader title="User management" description="Create and review users across clinical roles." />
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader title="Create user" />
          <CardBody>
            <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
              {mutation.error && <Notice tone="rose">{apiErrorMessage(mutation.error)}</Notice>}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name">
                  <Input {...form.register("first_name")} />
                </Field>
                <Field label="Last name">
                  <Input {...form.register("last_name")} />
                </Field>
                <Field label="Username">
                  <Input {...form.register("username", { required: true })} />
                </Field>
                <Field label="Email">
                  <Input {...form.register("email", { required: true })} type="email" />
                </Field>
                <Field label="Password">
                  <Input {...form.register("password", { required: true, minLength: 8 })} type="password" />
                </Field>
                <Field label="Role">
                  <Select {...form.register("role")}>
                    <option value="patient">Patient</option>
                    <option value="doctor">Doctor</option>
                    <option value="lab_technician">Lab Technician</option>
                    <option value="admin">Admin</option>
                  </Select>
                </Field>
              </div>
              <Field label="Phone">
                <Input {...form.register("phone_number")} />
              </Field>
              <Button loading={mutation.isPending} type="submit">Create user</Button>
            </form>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Users" />
          <CardBody className="p-0">
            <StatusTable
              columns={[
                { key: "full_name", label: "Name", render: (row) => row.full_name || row.username },
                { key: "email", label: "Email" },
                { key: "role", label: "Role", render: (row) => humanize(row.role) },
                { key: "date_joined", label: "Joined", render: (row) => formatDate(row.date_joined) }
              ]}
              emptyTitle="No users"
              rows={users.data || []}
            />
          </CardBody>
        </Card>
      </div>
    </>
  );
}
