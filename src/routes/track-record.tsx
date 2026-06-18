import { createFileRoute, Link } from "@tanstack/react-router"
import { samplePredictions, computeTrackRecord } from "~/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"

export const Route = createFileRoute("/track-record")({
  component: TrackRecordPage,
})

function TrackRecordPage() {
  const record = computeTrackRecord(samplePredictions)

  return (
    <main className="demo-page">
      <div className="mb-8">
        <p className="island-kicker mb-2">Predict Postmortem League</p>
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          Track Record
        </h1>
        <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
          Your verifiable prediction history with postmortem analysis.
        </p>
      </div>

      {/* Stats cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total Predictions", String(record.totalPredictions), null],
          ["Hit Rate", `${record.hitRate}%`, record.hitRate >= 50 ? "success" : "destructive"],
          ["Current Streak", `🔥 ${record.currentStreak}`, record.currentStreak > 0 ? "success" : "default"],
          ["Best Streak", `🏆 ${record.bestStreak}`, "secondary"],
        ].map(([label, value, variant]) => (
          <Card key={String(label)}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-normal text-[var(--sea-ink-soft)]">
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="display-title text-3xl font-bold text-[var(--sea-ink)]">
                {value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Error breakdown */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Error Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          {(() => {
            const settled = record.predictions.filter(
              (p) => p.settled && p.wasCorrect !== null,
            )
            const wrong = settled.filter((p) => !p.wasCorrect)
            if (wrong.length === 0) {
              return (
                <p className="text-sm text-[var(--palm)]">
                  No errors yet — keep it up!
                </p>
              )
            }
            return (
              <div className="space-y-2">
                {wrong.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-lg border border-[rgba(196,71,71,0.2)] bg-[rgba(196,71,71,0.05)] p-3"
                  >
                    <p className="text-sm font-semibold text-[var(--sea-ink)]">
                      {p.oracleName} — Predicted {p.direction} {p.targetPrice.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-[var(--sea-ink-soft)]">
                      Settled at: {p.settlementPrice?.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs italic text-[var(--sea-ink-soft)]">
                      "{p.reason}"
                    </p>
                  </div>
                ))}
              </div>
            )
          })()}
        </CardContent>
      </Card>

      {/* Prediction list */}
      <h2 className="display-title mb-4 text-xl font-bold text-[var(--sea-ink)]">
        All Predictions
      </h2>
      <div className="space-y-3">
        {record.predictions.map((pred, i) => (
          <Card key={pred.id} className="rise-in" style={{ animationDelay: `${i * 60}ms` }}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base">
                    {pred.oracleName}
                  </CardTitle>
                  <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">
                    {new Date(pred.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">C{String(pred.confidence)}</Badge>
                  {pred.settled ? (
                    <Badge
                      variant={pred.wasCorrect ? "success" : "destructive"}
                    >
                      {pred.wasCorrect ? "✓ Correct" : "✗ Wrong"}
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Pending</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[var(--sea-ink)]">
                Predicted{" "}
                <strong>
                  {pred.direction === "above" ? "above" : "below"}{" "}
                  {pred.targetPrice.toLocaleString()}
                </strong>
              </p>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                {pred.reason}
              </p>
              {pred.settled && (
                <Link to={`/postmortem/${pred.id}`}>
                  <Button variant="link" size="sm" className="mt-2 h-auto p-0">
                    View postmortem →
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  )
}
