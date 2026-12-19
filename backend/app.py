"""AWS Lambda handler for PulsePath's adaptive planning endpoint."""
import json
import os
import uuid
from datetime import datetime, timezone

import boto3

dynamodb = boto3.resource("dynamodb")
bedrock = boto3.client("bedrock-runtime")
table = dynamodb.Table(os.environ["PLANS_TABLE"])


def response(status, payload):
    return {"statusCode": status, "headers": {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*"}, "body": json.dumps(payload)}


def lambda_handler(event, _context):
    """Generate a concise, explainable itinerary and retain only the result."""
    try:
        body = json.loads(event.get("body") or "{}")
        task = body.get("task", "").strip()
        if not task:
            return response(400, {"message": "A task is required."})

        prompt = f"""You are PulsePath, a gentle urban planning assistant.
Create one short recommendation for this task: {task!r}.
Respect the supplied context: {json.dumps(body.get('context', {}))}.
Prioritize walking, cycling, and transit when practical. Be specific about the reason,
never invent a live data source, and respond as JSON with keys: suggestion, reason, carbon_tip."""
        model = os.environ.get("BEDROCK_MODEL_ID", "amazon.nova-lite-v1:0")
        raw = bedrock.converse(
            modelId=model,
            messages=[{"role": "user", "content": [{"text": prompt}]}],
            inferenceConfig={"maxTokens": 280, "temperature": 0.4},
        )
        text = raw["output"]["message"]["content"][0]["text"]
        recommendation = json.loads(text)
        plan = {"planId": str(uuid.uuid4()), "task": task, "createdAt": datetime.now(timezone.utc).isoformat(), **recommendation}
        table.put_item(Item=plan)
        return response(201, plan)
    except json.JSONDecodeError:
        return response(400, {"message": "Request body must be valid JSON."})
    except Exception as error:  # Log safely: no request contents or credentials.
        print(f"plan creation failed: {type(error).__name__}")
        return response(500, {"message": "We could not create a plan right now."})
