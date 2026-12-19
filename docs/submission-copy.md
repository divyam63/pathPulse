# PulsePath — Submission Copy

Use the entries below in the hackathon form. Replace bracketed profile links with the team leader’s actual public links.

## Project title

PulsePath — Adaptive, low-carbon daily planning

## What does your project do?

PulsePath is an adaptive day planner for people trying to get through a busy city day without adding unnecessary stress or carbon. People enter the things they need to do—errands, appointments, or destinations—and PulsePath turns changing conditions into a plan that is easy to act on. It considers the context it is given, such as weather changes and a preferred travel mode, then explains the best time or route in plain language.

The key design idea is that sustainable choices should not feel like an extra research project. Instead of showing a generic carbon score, PulsePath gives a timely, optional nudge: for example, taking a bus home before rainfall can save time, avoid getting soaked, and reduce emissions. Every suggestion includes a reason, so the person stays in control of their day.

The responsive web experience works as a local-first prototype without an account. When deployed, its planning action calls the AWS API and receives an AI-generated, structured recommendation. The project is designed for urban commuters, students, and anyone who wants a more thoughtful way to coordinate everyday movement.

## How did you use AWS in your project?

PulsePath uses a serverless AWS architecture defined with AWS SAM (Serverless Application Model). The browser sends a planning request to Amazon API Gateway, which invokes an AWS Lambda function written in Python. Lambda prepares a constrained prompt with the user’s task and explicitly supplied context, then calls Amazon Bedrock using Amazon Nova Lite to produce a concise recommendation, reason, and lower-carbon tip in structured JSON.

The generated plan is stored in Amazon DynamoDB with on-demand capacity and server-side encryption. This keeps persistence simple and scalable while avoiding a server to manage. IAM permissions in the SAM template are deliberately scoped to the plan table and the required Bedrock model invocation. API Gateway is the HTTP boundary, Lambda owns the orchestration, Bedrock provides the intelligent planning layer, and DynamoDB stores only the resulting plan rather than a raw location history.

AWS open-source / infrastructure tools used: AWS SAM template and SAM CLI deployment workflow.

AWS services used: Amazon API Gateway, AWS Lambda, Amazon Bedrock (Amazon Nova Lite), Amazon DynamoDB, and AWS IAM.

## Team leader’s contributions

Led product definition, interaction design, and end-to-end implementation. Built the responsive PulsePath web experience and its local-first planning flow; designed the explainable carbon nudge and adaptive itinerary interaction; created the AWS SAM infrastructure; implemented the Lambda, API Gateway, Amazon Bedrock, and DynamoDB integration; documented the architecture, deployment, security choices, and API contract; and tested the production frontend build and Python handler syntax.

## Feedback: what could be better

Amazon Bedrock’s model-access setup could be easier for first-time hackathon builders. The path between selecting a region, requesting model access where needed, and confirming that a particular model ID can be invoked is not always obvious from a minimal project setup. A small preflight command in the console or SAM CLI that checks region/model access and explains the exact remediation would reduce friction.

For AWS SAM, the developer experience is strong once configured, but the boundary between local emulation and an integration that calls a managed model can be confusing. A first-party example that combines SAM, API Gateway, Lambda, Bedrock Converse API, and a JSON response contract would help developers avoid mixing older Bedrock invocation formats with newer patterns. DynamoDB’s flexible schema is great for prototypes, though a clearer console prompt around access patterns before creating a table could help newcomers make better long-term key choices.

## Feedback: what worked well

AWS SAM made the architecture easy to review because the API endpoint, Lambda configuration, DynamoDB table, IAM permissions, and outputs are all in one version-controlled template. The `DynamoDBCrudPolicy` policy template and pay-per-request mode let us keep the prototype concise without giving the function broad AWS access or provisioning capacity.

Amazon Bedrock’s Converse API is especially useful for PulsePath because it provides a consistent message-based interface for an AI planning interaction. Amazon Nova Lite is a practical fit for producing short, structured recommendations with low latency and a focused prompt. Lambda fits the event-driven request path naturally, while API Gateway provides a clean public HTTP boundary. Together, these managed services allowed us to focus effort on the user experience, explainability, and responsible data choices instead of operating infrastructure.

## Video demo outline (under 3 minutes)

1. **0:00–0:20 — Problem:** Busy people want practical sustainable choices, but weather, transit, and errands make planning exhausting.
2. **0:20–1:10 — Product:** Show PulsePath’s day view, the clear-weather walk window, the transit nudge, and the “Rebalance this plan” interaction. Add a task to show the planning flow.
3. **1:10–1:55 — Architecture:** Show the README architecture diagram: browser → API Gateway → Lambda → Bedrock + DynamoDB. Explain that Nova Lite returns an explainable suggestion and DynamoDB stores the final plan.
4. **1:55–2:25 — AWS:** Briefly open `template.yaml` to show the serverless resources and least-privilege policy. Mention SAM deployment.
5. **2:25–2:50 — Learning:** Explain the focus on transparent AI suggestions, local-first demo mode, and only saving the final plan rather than a location trail.
