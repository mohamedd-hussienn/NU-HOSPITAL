import PageHeader from "../../components/layout/PageHeader";

export default function PharmacyDisabled() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="External pharmacy integration"
        description="This system is now integrated with an external pharmacy provider. Internal pharmacy management has been retired."
      />
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Pharmacy services are handled externally</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Prescription fulfilment and medicine inventory are now managed by a dedicated external pharmacy partner.
          Use the external pharmacy dashboard or your pharmacy provider portal for order tracking and fulfilment.
        </p>
      </div>
    </div>
  );
}
