# Optional live wiring — reference only

**Do not run these snippets as part of the course.** The browser and labs never call AWS. This wiring is source-verified (2026-12-21 UTC), not tested on an AWS account. If adapting it independently, review possible charges, logging and retention, exact model/profile and Region support, IAM, and any Preview/Beta conditions. The uppercase names represent existing approved deployment inputs. Never make these calls from the browser or accept client-chosen session IDs, actor IDs or source URIs as authorization.

## App-owned: Bedrock Converse + a durable revision

[`labs/python/aws_adapter.py`](labs/python/aws_adapter.py) illustrates the text-only shape. In real code use a least-privilege backend and a supported `bedrock-runtime` client:

```python
# Illustrative shape only; no client is created by the local course.
fields = {"system": [{"text": instructions}], "messages": selected_messages}
count = runtime.count_tokens(modelId=MODEL_ID, input={"converse": fields})
if count["inputTokens"] <= validated_prompt_ceiling:
    reply = runtime.converse(modelId=MODEL_ID, **fields,
                             inferenceConfig={"maxTokens": reserved_output})
    # Validate stopReason, blocks, and usage before committing.
else:
    # Repack fitting history, or route an overlong new input to document processing.
    ...
```

For tools and other supported fields count the matching request shape. Follow signed reasoning replay rules; do not splice the assistant's tool call away from a matched result. Check [`CountTokens`](https://docs.aws.amazon.com/bedrock/latest/userguide/count-tokens.html) and [`Converse`](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html); inference and counting support differ. Consider `bedrock:CountTokens`, `bedrock:InvokeModel`, and the separate streaming permission when designing the role. A live measurement is remote even when uncharged.

A versioned S3 object holds the canonical source or large tool artifact. Commit its pointer only after a successful write. Use a DynamoDB partition scoped to the authenticated tenant and conversation, with `HEAD`, `EVT#<sequence>` and `REQ#<id>` in one conditional transaction. Replay paginated events only through the committed revision; validate gaps and expiry. On an ambiguous timeout, check `REQ#<id>` and validate the recorded request body/identity before returning the saved result. The transaction `ClientRequestToken` retry window alone is not durable deduplication. Multiple workers need leases or a conditional decision protocol; don't pretend a storage transaction makes inference exactly-once. See [DynamoDB transactions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html) and [S3 lifecycle](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html).

## Strands Agents 1.70.0

Swap local file storage and the fake model for existing S3 storage and a Bedrock model. Recreate dependencies at each worker and send only the new turn. The new context manager pairs with `SnapshotSessionManager`, not the legacy `S3SessionManager`.

```python
from strands import Agent
from strands.models import BedrockModel
from strands.session import SnapshotSessionManager
from strands.storage import S3Storage


def strands_for(authorized_session_id):
    storage = S3Storage(BUCKET, prefix="context-demo", region_name=REGION)
    return Agent(model=BedrockModel(model_id=MODEL_ID, region_name=REGION),
                 agent_id="deployment", context_manager="auto", storage=storage,
                 session_manager=SnapshotSessionManager(authorized_session_id))

# On each worker: strands_for(authorized_session_id)(new_question)
```

For old exact turn evidence, choose archive permissions and lifecycle and bound `retrieve_context` output. For across-thread preferences, `MemoryManager(stores=[FileMemoryStore(name=actor_scope, storage=S3Storage(...))])` is a separate pattern and a keyword/file store, not automatically semantic. The [pinned Strands source](https://github.com/strands-agents/harness-sdk/tree/28fad81faac0d841153f224f3c7b8700755ff982/strands-py) documents both.

## LangGraph 1.3.5 / LangChain 1.7.0

Swap the fake-backed model and SQLite saver for a real model and a persistent saver. Keep different, versioned thread IDs per application/state schema. Only demonstrate sizing with toy cutoffs; enforce a real assembled-request and output budget before live calls.

```python
from langchain_aws import ChatBedrockConverse  # langchain-aws==1.10.4
from langgraph_checkpoint_aws import DynamoDBSaver  # ==1.3.2

chat = ChatBedrockConverse(model_id=MODEL_ID, region_name=REGION)
saver = DynamoDBSaver(table_name=CHECKPOINT_TABLE, region_name=REGION,
                     consistent_read=True)
# Use graph_app(chat, saver) OR chain_app(chat, saver) from the lesson recipe.
# app.invoke({"messages": [("user", new_question)]},
#            config={"configurable": {"thread_id": authorized_thread_id}},
#            durability="sync")
```

- Optional S3 offload for `DynamoDBSaver` holds large serialized checkpoints, not model-visible prompts. Use the required table schema and least-privilege access; a new app-level invocation of a pending thread is not the same as `Command(resume=...)`.
- `AgentCoreMemorySaver(MEMORY_ID, region_name=REGION)` uses `configurable.actor_id` and `thread_id` to store events in AgentCore. Its experimental snapshot format is not compaction; pin serialization across workers and confirm migration support.
- `BedrockSessionSaver(region_name=REGION)` uses the Bedrock **Agent Runtime Session Management** API (Preview), not Converse or AgentCore Runtime. Create a session via `saver.session_client.create_session()` and use its `.session_id` as `thread_id`; the async variant is `AsyncBedrockSessionSaver`.
- `DynamoDBStore(table_name=MEMORY_TABLE, region_name=REGION)` can keep preferences under an app-derived namespace like `(tenant_id, actor_id, "preferences")`. A store is not a saver. `AgentCoreMemoryStore` in this pin expects a `BaseMessage` value at `(actor_id, session_id)`, not arbitrary JSON; search depends on asynchronous processing and configured strategies and the generic delete path is unsupported.

[Versioned AWS saver source and backend examples](https://github.com/langchain-ai/langchain-aws/tree/8c56e352eddc828f1c2c5054d6f30b1c324545a1/libs/langgraph-checkpoint-aws) · [Bedrock Session Management](https://docs.aws.amazon.com/bedrock/latest/userguide/sessions.html) · [AgentCore Memory](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html). Use a synthetic canary in an approved environment to check schema, expiry/recovery, near-limit and tool cases, and logging before accepting production data. No canary, resource creation or live inference is part of this repository.
