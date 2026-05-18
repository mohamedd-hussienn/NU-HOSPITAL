import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import { getMe, login, registerPatient } from "../../api/auth";
import Button from "../../components/ui/Button";
import { Field, Input, Select, Textarea } from "../../components/ui/Field";
import Notice from "../../components/ui/Notice";
import { useAuthStore } from "../../store/authStore";
import { apiErrorMessage } from "../../utils/api";
import { dashboardPath } from "../../utils/roles";
import AuthShell from "./AuthShell";

export default function Register() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const { register, handleSubmit, formState, watch } = useForm({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      first_name: "",
      last_name: "",
      date_of_birth: "",
      sex: "unknown",
      blood_type: "unknown",
      phone_number: "",
      address: ""
    }
  });

  const mutation = useMutation({
    mutationFn: async (values) => {
      await registerPatient(values);
      const tokens = await login({ username: values.username, password: values.password });
      setSession({ access: tokens.access, refresh: tokens.refresh });
      const user = await getMe();
      setSession({ user });
      return user;
    },
    onSuccess: (user) => navigate(dashboardPath(user.role), { replace: true })
  });

  return (
    <AuthShell title="Create patient account" subtitle="Registration opens your patient profile and EMR in the clinic system.">
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
        {mutation.error && (
          <div className="sm:col-span-2">
            <Notice tone="rose">{apiErrorMessage(mutation.error)}</Notice>
          </div>
        )}
        <Field error={formState.errors.first_name?.message} label="First name">
          <Input {...register("first_name", { required: "First name is required" })} error={formState.errors.first_name} />
        </Field>
        <Field error={formState.errors.last_name?.message} label="Last name">
          <Input {...register("last_name", { required: "Last name is required" })} error={formState.errors.last_name} />
        </Field>
        <Field error={formState.errors.username?.message} label="Username">
          <Input {...register("username", { required: "Username is required" })} error={formState.errors.username} />
        </Field>
        <Field error={formState.errors.email?.message} label="Email">
          <Input {...register("email", { required: "Email is required" })} error={formState.errors.email} type="email" />
        </Field>
        <Field error={formState.errors.password?.message} label="Password">
          <Input
            {...register("password", { required: "Password is required", minLength: { value: 8, message: "Use at least 8 characters" } })}
            error={formState.errors.password}
            type="password"
          />
        </Field>
        <Field error={formState.errors.date_of_birth?.message} label="Date of birth">
          <Input {...register("date_of_birth", { required: "Date of birth is required" })} error={formState.errors.date_of_birth} type="date" />
        </Field>
        <Field label="Sex">
          <Select {...register("sex")}>
            <option value="unknown">Unknown</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </Select>
        </Field>
        <Field label="Blood type">
          <Select {...register("blood_type")}>
            {["unknown", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Phone number">
          <Input {...register("phone_number")} />
        </Field>
        <Field label="Emergency contact">
          <Input {...register("emergency_contact_phone")} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Address">
            <Textarea {...register("address")} />
          </Field>
        </div>
        <Button className="sm:col-span-2" loading={mutation.isPending} type="submit">
          Create account
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        Already registered?{" "}
        <Link className="font-semibold text-clinic-700 hover:text-clinic-900" to="/login">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
