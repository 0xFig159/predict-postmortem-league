import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router"
import { useState } from "react"
import { sampleOracles } from "~/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"

interface PredictSearch {
  oracleId?: string
}

export const Route = createFileRoute("/predict")({
  component: PredictPage,
  validateSearch: (search: Record<string, unknown>): PredictSearch => ({
    oracleId: search.oracleId as string | undefined,
  }),
})

function PredictPage() {
  const search = useSearch({ from: "/predict" })
  const navigate = useNavigate()
  const oracles = sampleOracles.filter((o) => o.status !== "settled")
  const [selectedOracle, setSelectedOracle] = useState(
    search.oracleId || oracles[0]?.id || "",
  )
  const [direction, setDirection] = useState<"above" | "below">("above")
  const [targetPrice, setTargetPrice] = useState("")
  const [reason, setReason] = useState("")
  const [confidence, setConfidence] = useState(5)
  const [submitted, setSubmitted] = useState(false)

  const selected = oracles.find((o) => o.id === selectedOracle)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    // ponytail: in MVP this stores locally — wire to Move contract + Sui tx in production
    setSubmitted(true)
    console.log({
      oracleId: selectedOracle,
      direction,
      targetPrice: Number(targetPrice),
      reason,
      confidence,
    })
  }

  if (submitted) {
    return (
      <main className="demo-page demo-center">
        <Card className="max-w-lg text-center">
          <CardHeader>
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(47,106,74,0.12)]">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--palm)]">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <CardTitle className="text-2xl">Prediction Submitted!</CardTitle>
            <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
              Your prediction has been recorded. When the market settles, a
              postmortem card will be generated automatically.
            </p>
          </CardHeader>
          <CardContent className="flex justify-center gap-3">
            <Button onClick={() => setSubmitted(false)} variant="outline">
              Make Another
            </Button>
            <Button onClick={() => navigate({ to: "/track-record" })}>
              View Track Record
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="demo-page">
      <div className="mb-8">
        <p className="island-kicker mb-2">DeepBook Predict</p>
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          New Prediction
        </h1>
        <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
          Record your prediction with a reason. After settlement, a postmortem
          card will help you review your reasoning.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Oracle selection */}
          <Card>
            <CardHeader>
              <CardTitle>Market</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2">
                {oracles.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setSelectedOracle(o.id)}
                    className={`rounded-xl border p-3 text-left text-sm transition ${
                      selectedOracle === o.id
                        ? "border-[var(--lagoon-deep)] bg-[rgba(79,184,178,0.1)]"
                        : "border-[var(--line)] bg-[var(--surface-strong)] hover:border-[rgba(79,184,178,0.4)]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-2.5 w-2.5 rounded-full ${
                          o.status === "active"
                            ? "bg-[var(--palm)]"
                            : "bg-[var(--sea-ink-soft)]"
                        }`}
                      />
                      <span className="font-semibold text-[var(--sea-ink)]">
                        {o.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--sea-ink-soft)]">
                      Expires {new Date(o.expiry).toLocaleTimeString()}
                    </p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Direction + Target */}
          <Card>
            <CardHeader>
              <CardTitle>Prediction</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--sea-ink)]">
                  Direction
                </label>
                <div className="flex gap-2">
                  {(["above", "below"] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDirection(d)}
                      className={`flex-1 rounded-xl border px-4 py-2.5 text-center text-sm font-bold transition ${
                        direction === d
                          ? d === "above"
                            ? "border-[var(--palm)] bg-[rgba(47,106,74,0.12)] text-[var(--palm)]"
                            : "border-[rgba(196,71,71,0.3)] bg-[rgba(196,71,71,0.08)] text-[#9f3030]"
                          : "border-[var(--line)] bg-[var(--surface-strong)] text-[var(--sea-ink-soft)]"
                      }`}
                    >
                      {d === "above" ? "Above ↑" : "Below ↓"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--sea-ink)]">
                  Target Price (USDT)
                </label>
                <input
                  type="number"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  placeholder="e.g., 68500"
                  required
                  className="demo-input"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--sea-ink)]">
                  Your Reasoning
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Why do you think this will happen? What indicators or news support your view?"
                  required
                  rows={4}
                  className="demo-textarea"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--sea-ink)]">
                  Confidence: {confidence}/10
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={confidence}
                  onChange={(e) => setConfidence(Number(e.target.value))}
                  className="w-full accent-[var(--lagoon-deep)]"
                />
                <div className="mt-1 flex justify-between text-xs text-[var(--sea-ink-soft)]">
                  <span>Low</span>
                  <span>High</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button type="submit" size="lg" className="w-full">
            Submit Prediction
          </Button>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Why record reasons?</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--sea-ink-soft)]">
              <ul className="m-0 list-disc space-y-2 pl-4">
                <li>Build a verifiable track record</li>
                <li>Identify patterns in your reasoning</li>
                <li>Learn from mistakes with postmortem cards</li>
                <li>Share your prediction skills publicly</li>
              </ul>
            </CardContent>
          </Card>

          {selected && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Market</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-[var(--sea-ink)]">
                <p className="font-semibold">{selected.name}</p>
                <p className="text-xs text-[var(--sea-ink-soft)]">
                  {selected.description}
                </p>
                <p className="mt-2 text-xs text-[var(--sea-ink-soft)]">
                  Expiry: {new Date(selected.expiry).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </form>
    </main>
  )
}
