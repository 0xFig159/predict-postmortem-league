import { createFileRoute, Link } from "@tanstack/react-router"
import { samplePredictions, getPostmortemFromPrediction } from "~/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"

export const Route = createFileRoute("/postmortem/$id")({
  component: PostmortemPage,
  notFoundComponent: () => (
    <main className="demo-page demo-center">
      <Card className="max-w-md text-center">
        <CardHeader>
          <CardTitle>Postmortem Not Found</CardTitle>
          <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
            This prediction hasn't been settled yet or doesn't exist.
          </p>
        </CardHeader>
        <CardContent>
          <Link to="/track-record">
            <Button variant="outline">Back to Track Record</Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  ),
})

function PostmortemPage() {
  const { id } = Route.useParams()
  const prediction = samplePredictions.find((p) => p.id === id)
  const card = prediction ? getPostmortemFromPrediction(prediction) : null

  if (!prediction || !card) {
    return <Route.notFoundComponent />
  }

  return (
    <main className="demo-page">
      <div className="mb-8">
        <p className="island-kicker mb-2">Postmortem Review</p>
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          {card.wasCorrect ? "✓ Correct Call" : "✗ Missed"}
        </h1>
        <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
          {card.oracleName} &middot;{" "}
          {new Date(card.createdAt).toLocaleDateString()}
        </p>
      </div>

      {/* Result banner */}
      <Card
        className={`mb-6 border-2 ${
          card.wasCorrect
            ? "border-[rgba(47,106,74,0.35)] bg-[rgba(47,106,74,0.06)]"
            : "border-[rgba(196,71,71,0.3)] bg-[rgba(196,71,71,0.06)]"
        }`}
      >
        <CardContent className="flex items-center gap-4 py-6">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full ${
              card.wasCorrect
                ? "bg-[rgba(47,106,74,0.14)]"
                : "bg-[rgba(196,71,71,0.1)]"
            }`}
          >
            <span className="text-2xl">
              {card.wasCorrect ? "✓" : "✗"}
            </span>
          </div>
          <div>
            <p
              className={`text-lg font-bold ${
                card.wasCorrect
                  ? "text-[var(--palm)]"
                  : "text-[#9f3030]"
              }`}
            >
              {card.wasCorrect
                ? "Prediction was correct"
                : "Prediction was incorrect"}
            </p>
            <p className="text-sm text-[var(--sea-ink-soft)]">
              Direction: {card.direction === "above" ? "Above" : "Below"}{" "}
              {card.targetPrice.toLocaleString()} &middot; Settled at:{" "}
              {card.settlementPrice.toLocaleString()}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Details grid */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Prediction Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--sea-ink-soft)]">Market</span>
              <span className="font-semibold text-[var(--sea-ink)]">
                {card.oracleName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sea-ink-soft)]">Direction</span>
              <span className="font-semibold text-[var(--sea-ink)]">
                {card.direction === "above" ? "Above ↑" : "Below ↓"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sea-ink-soft)]">Target Price</span>
              <span className="font-semibold text-[var(--sea-ink)]">
                {card.targetPrice.toLocaleString()} USDT
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sea-ink-soft)]">
                Settlement Price
              </span>
              <span className="font-semibold text-[var(--sea-ink)]">
                {card.settlementPrice.toLocaleString()} USDT
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sea-ink-soft)]">
                Error Magnitude
              </span>
              <span className="font-semibold text-[var(--sea-ink)]">
                {card.errorMagnitude.toLocaleString()} USDT
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Original Reasoning</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-3 flex items-center gap-2">
              <Badge variant="outline">
                Confidence: {card.confidence}/10
              </Badge>
              {card.walrusBlobId && (
                <Badge variant="secondary">✓ Walrus Verified</Badge>
              )}
            </div>
            <p className="text-sm italic text-[var(--sea-ink)]">
              "{card.reason}"
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Walrus evidence */}
      {card.walrusBlobId && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm">Walrus Evidence</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[var(--sea-ink-soft)]">
              This postmortem card has been anchored to Walrus for
              verifiability.
            </p>
            <code className="mt-2 inline-block break-all text-xs">
              Blob ID: {card.walrusBlobId}
            </code>
          </CardContent>
        </Card>
      )}

      {/* Learning section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">What can you learn?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-[var(--sea-ink-soft)]">
          {!card.wasCorrect ? (
            <>
              <p>
                • Your prediction was{" "}
                {card.direction === "above" ? "above" : "below"} the actual
                settlement of{" "}
                {card.settlementPrice.toLocaleString()}.
              </p>
              <p>
                • The error was{" "}
                {card.errorMagnitude.toLocaleString()} USDT away from your
                target.
              </p>
              <p>
                • Review your reasoning: what did you miss? Was the analysis
                sound but execution off?
              </p>
            </>
          ) : (
            <>
              <p>
                • Your directional call was correct. What aspects of your
                analysis worked well?
              </p>
              <p>
                • Your target was{" "}
                {(card.settlementPrice - card.targetPrice).toLocaleString()}{" "}
                USDT from the actual price.
              </p>
              <p>• Can you identify which signals were most predictive?</p>
            </>
          )}
        </CardContent>
      </Card>

      <div className="mt-8 flex justify-center gap-3">
        <Link to="/track-record">
          <Button variant="outline">Back to Track Record</Button>
        </Link>
        <Link to="/predict">
          <Button>Make Another Prediction</Button>
        </Link>
      </div>
    </main>
  )
}
