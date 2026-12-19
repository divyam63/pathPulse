# PulsePath

> An adaptive day planner that turns changing city conditions into calmer, lower-carbon routines.

![PulsePath interface](docs/preview.svg)

## Why it exists

The sustainable choice is often the choice that requires the most time, research, and certainty. PulsePath reduces that friction. A person adds the things they need to do; PulsePath considers their preferences and timely context—weather, transit, opening hours, and route shape—to suggest an itinerary with clear, human reasons behind every nudge.

The prototype is intentionally designed around agency: a plan is a starting point, not an order. The experience explains what changed and lets someone rebalance it in a click.

## What’s here

- A responsive, accessible web experience with a usable local-first planning flow
- A conversational **Pulse Console** for natural-language missions and explainable agent responses
- A live **signal layer** that makes weather, transit, calendar, and impact context inspectable
- A **Scenario Lab** for comparing time and carbon trade-offs before committing to a route
- An AWS SAM backend for `POST /plans`
- Amazon Bedrock (Amazon Nova Lite) for concise, structured plan suggestions
- Amazon DynamoDB for encrypted, serverless plan persistence
- Amazon API Gateway as the public HTTP boundary

## Architecture

```text
Browser ──POST /plans──> Amazon API Gateway ──> AWS Lambda
                                                   │
                                      ┌────────────┴────────────┐
                                      ▼                         ▼
                               Amazon Bedrock             Amazon DynamoDB
                              (Nova Lite reasoning)       (saved plan)
```

The UI currently uses a local, privacy-friendly prototype path so it can be explored without AWS credentials. Deploying the SAM stack exposes the live API; set `VITE_PLAN_API_URL` to the `PlanApiUrl` output before building to connect it.

## Run locally

```bash
npm install
npm run dev
```

## Deploy the AWS backend

Prerequisites: AWS CLI configured, AWS SAM CLI, and Amazon Nova Lite model access enabled in your intended Bedrock region.

```bash
sam build
sam deploy --guided
```

The template uses on-demand DynamoDB and a short Lambda timeout to keep the prototype economical. Charges may apply under your AWS account.

## API contract

`POST /plans`

```json
{
  "task": "pick up a prescription",
  "context": { "transportPreference": "transit", "weather": "light rain after 18:15" }
}
```

The service returns a `suggestion`, a plain-language `reason`, and a `carbon_tip`.

## Responsible design notes

- The service retains the final plan, not a raw location history.
- The prompt requests transparent reasons and avoids claims of live information it was not provided.
- The frontend works without an account or external tracker.

## Built for

Amazon Winter Hackathon submission · 2025
