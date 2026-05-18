import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";

import { paymentsApi } from "../../api/payments";
import PageHeader from "../../components/layout/PageHeader";
import Badge, { statusTone } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { Card, CardBody } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Notice from "../../components/ui/Notice";
import { useInvoices } from "../../hooks/useAppData";
import { apiErrorMessage } from "../../utils/api";
import { formatDate, formatMoney, humanize } from "../../utils/format";

export default function PatientPayments() {
  const queryClient = useQueryClient();
  const invoices = useInvoices();
  const mutation = useMutation({
    mutationFn: (invoice) => paymentsApi.payInvoice(invoice.id, { amount: invoice.amount, method: "card", provider_reference: `checkout-${invoice.id}` }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["invoices"] })
  });

  return (
    <>
      <PageHeader title="Payments" description="Review invoices and complete checkout with the payment API." />
      {mutation.error && <Notice tone="rose">{apiErrorMessage(mutation.error)}</Notice>}
      <div className="mt-4 grid gap-4">
        {invoices.data?.length ? (
          invoices.data.map((invoice) => (
            <Card key={invoice.id}>
              <CardBody>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="rounded-lg bg-clinic-50 p-3 text-clinic-700">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-950">{invoice.invoice_number}</p>
                      <p className="mt-1 text-sm text-slate-500">{invoice.description} · Due {formatDate(invoice.due_at)}</p>
                      {(invoice.doctor_name || invoice.treatment) && (
                        <p className="mt-1 text-sm text-slate-500">
                          {invoice.doctor_name && <span>Dr. {invoice.doctor_name}</span>}
                          {invoice.doctor_name && invoice.treatment && <span className="mx-2">·</span>}
                          {invoice.treatment && <span>Treatment #{invoice.treatment}</span>}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-lg font-bold text-slate-950">{formatMoney(invoice.amount)}</p>
                    <Badge tone={statusTone(invoice.status)}>{humanize(invoice.status)}</Badge>
                    {invoice.status === "pending" && (
                      <Button loading={mutation.isPending} onClick={() => mutation.mutate(invoice)}>
                        Pay now
                      </Button>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          ))
        ) : (
          <EmptyState title="No invoices" />
        )}
      </div>
    </>
  );
}
