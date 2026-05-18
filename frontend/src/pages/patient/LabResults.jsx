import PageHeader from "../../components/layout/PageHeader";
import Badge, { statusTone } from "../../components/ui/Badge";
import { Card, CardBody } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import { useLabResults } from "../../hooks/useAppData";
import { formatDateTime, humanize } from "../../utils/format";

export default function PatientLabResults() {
  const results = useLabResults();

  return (
    <>
      <PageHeader title="Lab and X-Ray results" description="Final diagnostic reports released by the lab." />
      <div className="grid gap-4">
        {results.data?.length ? (
          results.data.map((result) => (
            <Card key={result.id}>
              <CardBody>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-950">{result.result_title}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDateTime(result.released_at || result.created_at)}</p>
                  </div>
                  <div className="flex gap-2">
                    {result.abnormal_flag && <Badge tone="rose">Abnormal</Badge>}
                    <Badge tone={statusTone(result.status)}>{humanize(result.status)}</Badge>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">{result.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {result.report_file && (
                    <a className="text-sm font-semibold text-clinic-700 hover:text-clinic-900" href={result.report_file} rel="noreferrer" target="_blank">
                      Open report
                    </a>
                  )}
                  {result.image_file && (
                    <a className="text-sm font-semibold text-clinic-700 hover:text-clinic-900" href={result.image_file} rel="noreferrer" target="_blank">
                      Open image
                    </a>
                  )}
                </div>
              </CardBody>
            </Card>
          ))
        ) : (
          <EmptyState title="No released results" />
        )}
      </div>
    </>
  );
}
