import { createFileRoute, Link } from "@tanstack/react-router"
import { sampleOracles, samplePredictions, computeTrackRecord } from "~/lib/mock-data"
import { Badge } from "~/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Button } from "~/components/ui/button"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
  const activeOracles = sampleOracles.filter((o) => o.status === "active")
  const record = computeTrackRecord(samplePredictions)

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      {/* Hero */}
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.32),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.18),transparent_66%)]" />
        <p className="island-kicker mb-3">Predict Postmortem League</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          Predict. Record. Reflect.
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          A verifiable prediction track record with postmortem review. Connect
          DeepBook Predict, record your reasoning, and get postmortem cards
          that help you learn from every trade.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/predict">
            <Button size="lg">Make a Prediction</Button>
          </Link>
          <Link to="/track-record">
            <Button variant="outline" size="lg">
              View Track Record
            </Button>
          </Link>
        </div>
      </section>

      {/* Stats summary */}
      <section className="mt-6 grid gap-4 sm:grid-cols-4">
        {[
          ["Total Predictions", String(record.totalPredictions)],
          ["Hit Rate", `${record.hitRate}%`],
          ["Current Streak", String(record.currentStreak)],
          ["Best Streak", String(record.bestStreak)],
        ].map(([label, value], i) => (
          <Card key={label} className="rise-in p-4 pt-4 text-center" style={{ animationDelay: `${i * 80 + 300}ms` }}>
            <CardContent className="p-0">
              <p className="display-title text-3xl font-bold text-[var(--sea-ink)]">{value}</p>
              <p className="mt-1 text-xs text-[var(--sea-ink-soft)]">{label}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Active Oracles */}
      <section className="mt-10">
        <h2 className="display-title mb-4 text-xl font-bold text-[var(--sea-ink)]">
          Active Markets
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {activeOracles.map((oracle, i) => (
            <Card key={oracle.id} className="rise-in" style={{ animationDelay: `${i * 100 + 400}ms` }}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{oracle.name}</CardTitle>
                  <Badge variant="secondary">Active</Badge>
                </div>
                <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                  {oracle.description}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-[var(--sea-ink-soft)]">
                  Expires:{" "}
                  {new Date(oracle.expiry).toLocaleString()}
                </p>
                <Link to="/predict" search={{ oracleId: oracle.id }}>
                  <Button variant="outline" size="sm" className="mt-3 w-full">
                    Predict
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent predictions */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="display-title text-xl font-bold text-[var(--sea-ink)]">
            Recent Predictions
          </h2>
          <Link to="/track-record">
            <Button variant="ghost" size="sm">
              View all →
            </Button>
          </Link>
        </div>
        <div className="space-y-3">
          {samplePredictions.slice(0, 3).map((pred, i) => (
            <Card key={pred.id} className="rise-in" style={{ animationDelay: `${i * 80 + 500}ms` }}>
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
                  {pred.settled ? (
                    <Badge variant={pred.wasCorrect ? "success" : "destructive"}>
                      {pred.wasCorrect ? "✓ Correct" : "✗ Wrong"}
                    </Badge>
                  ) : (
                    <Badge variant="outline">Pending</Badge>
                  )}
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
                <p className="mt-1 text-sm text-[var(--sea-ink-soft)] line-clamp-2">
                  {pred.reason}
                </p>
                {pred.settled && (
                  <Link to={`/postmortem/${pred.id}`}>
                    <Button variant="link" size="sm" className="mt-1 h-auto p-0">
                      View postmortem →
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}
