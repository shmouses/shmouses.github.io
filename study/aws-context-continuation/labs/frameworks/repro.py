import asyncio
import os
from pathlib import Path
import socket
import sys
from types import SimpleNamespace

# Fail closed for network, including any accidentally enabled exporter.
def no_network(*args, **kwargs):
    raise AssertionError("network is disabled")

socket.socket.connect = no_network
socket.socket.connect_ex = no_network
os.environ.update(AWS_EC2_METADATA_DISABLED="true", LANGSMITH_TRACING="false",
                  LANGCHAIN_TRACING_V2="false", OTEL_SDK_DISABLED="true")

from botocore.exceptions import ClientError
from langchain.agents import AgentState, create_agent
from langchain.agents.middleware import SummarizationMiddleware
from langchain_aws import ChatBedrockConverse
from langchain_core.messages import HumanMessage, RemoveMessage
from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.graph import END, START, MessagesState, StateGraph
from langgraph.graph.message import REMOVE_ALL_MESSAGES
from langgraph.store.sqlite import SqliteStore
from langgraph.types import Command, interrupt
from strands import Agent
from strands.agent.conversation_manager import (SlidingWindowConversationManager,
                                                SummarizingConversationManager)
from strands.memory import MemoryManager
from strands.models import BedrockModel
from strands.session import SnapshotSessionManager
from strands.storage import LocalFileStorage
from strands.vended_memory_stores.file_memory_store import FileMemoryStore

MODEL = "anthropic.claude-sonnet-4-20250514-v1:0"  # fake only
FACT, RAW = "ORCHID-17", "RAW-TELEMETRY-92"
SUMMARY = "Brief: deployment target is " + FACT
SUMMARIZE = "SCOUT_SUMMARIZE"
ASK = "Which deployment target should we use?"
SEED = [
    ("user", "Help with this deployment."),
    ("assistant", "Ready to begin."),
    ("user", f"Use {FACT}. Original telemetry label {RAW}." + " calibration" * 850),
    ("assistant", "Recorded the target."),
    ("user", "More telemetry." + " detail" * 250),
    ("assistant", "Logged."),
    ("user", "Recent: finish the rollout review."),
    ("assistant", "Ready."),
]


class FakeConverse:
    meta = SimpleNamespace(region_name="us-west-2")

    def __init__(self, reject_uncompacted=False):
        self.requests = []
        self.reject_uncompacted = reject_uncompacted

    def converse(self, *, messages, **kwargs):
        text = "\n".join(b["text"] for m in messages for b in m["content"] if "text" in b)
        is_summary = any(s in text for s in (SUMMARIZE, "Your only task now is to summarize everything above",
                                              "Please summarize this conversation."))
        self.requests.append((is_summary, text))
        if self.reject_uncompacted and not is_summary and len(text) > 2000:
            raise ClientError({"Error": {"Code": "ValidationException",
                                         "Message": "Input is too long for requested model"}}, "Converse")
        if is_summary:
            reply = SUMMARY if FACT in text else "Brief: no known target"
        else:
            reply = FACT if FACT in text else "UNKNOWN"
        return {"output": {"message": {"role": "assistant", "content": [{"text": reply}]}},
                "stopReason": "end_turn", "metrics": {"latencyMs": 1},
                "usage": {"inputTokens": max(1, len(text) // 4), "outputTokens": 5,
                          "totalTokens": max(1, len(text) // 4) + 5}, "ResponseMetadata": {}}


def strands_model(fake):
    return BedrockModel(boto_session=SimpleNamespace(region_name="us-west-2", client=lambda **kw: fake),
                        model_id=MODEL, streaming=False, context_window_limit=1000)


def strands_seed():
    return [{"role": role, "content": [{"text": text}]} for role, text in SEED]


def make_strands(fake, path, session_id, seed, **kwargs):
    storage = LocalFileStorage(str(path / "strands"))
    return Agent(model=strands_model(fake), agent_id="deployment", storage=storage, context_manager="auto",
                 session_manager=SnapshotSessionManager(session_id), callback_handler=None,
                 messages=strands_seed() if seed else None,
                 state={"cursor": "review"} if seed else None, **kwargs)


class GraphState(MessagesState):
    summary: str
    cursor: str


class ChainState(AgentState):
    cursor: str


def graph_app(model, saver):
    # Exact only for this text fixture; not a real Bedrock token counter.
    def compact(s: GraphState):
        history = s["messages"]
        if sum(len(m.text) for m in history) // 4 < 500 or len(history) <= 4:
            return {}
        # Text-only demo. For tools choose a complete turn boundary instead.
        old, recent = history[:-4], history[-4:]
        prompt = f"{SUMMARIZE}\n{s.get('summary', '')}\n" + "\n".join(m.text for m in old)
        return {"summary": model.invoke(prompt).text,
                "messages": [RemoveMessage(id=REMOVE_ALL_MESSAGES), *recent]}

    def answer(s: GraphState):
        brief = [HumanMessage(s["summary"])] if s.get("summary") else []
        return {"messages": [model.invoke(brief + s["messages"])]}

    return (StateGraph(GraphState).add_node("compact", compact).add_node("answer", answer)
            .add_edge(START, "compact").add_edge("compact", "answer").add_edge("answer", END)
            .compile(checkpointer=saver))


def chain_app(model, saver):
    return create_agent(model, tools=[], state_schema=ChainState, checkpointer=saver,
                        middleware=[SummarizationMiddleware(model, trigger=("messages", 8),
                                    keep=("messages", 4), summary_prompt=SUMMARIZE + "\n{messages}")])


async def has_archive_fact(agent):
    archive = agent.context_manager.archive
    for key in await archive.list():
        if RAW in str(await archive.retrieve(key)):
            return True
    return False


def check(fake, seed, last):
    assert last == FACT, last
    summary_calls = [text for kind, text in fake.requests if kind]
    final = fake.requests[-1][1]
    assert len(summary_calls) == int(seed), [kind for kind, _ in fake.requests]
    assert SUMMARY in final and RAW not in final and ASK in final, final[:1000]
    return len(summary_calls), len(final)


def extra_tests(path, seed):
    if seed:
        for manager, expected in (
            (SlidingWindowConversationManager(window_size=4, per_turn=True), "UNKNOWN"),
            (SummarizingConversationManager(summary_ratio=0.8, preserve_recent_messages=4), FACT),
        ):
            fake = FakeConverse(reject_uncompacted=True)
            app = Agent(model=strands_model(fake), conversation_manager=manager, callback_handler=None,
                        messages=strands_seed())
            assert str(app(ASK)).strip() == expected
            kinds = [kind for kind, _ in fake.requests]
            assert kinds == ([False] if expected == "UNKNOWN" else [False, True, False]), kinds
            assert RAW not in fake.requests[-1][1]
        print("Legacy Strands: sliding window forgot target; summarizer recovered after synthetic overflow")

    # Cross-session knowledge is a different dataset than the rolling summary/checkpoint.
    def memory(actor):
        return MemoryManager(stores=[FileMemoryStore(name=actor, storage=LocalFileStorage(str(path / "mem")))])

    owner = memory("actor-1")
    ns, key = ("actor-1", "preferences"), "target"
    with SqliteStore.from_conn_string(str(path / "memory.sqlite")) as store:
        if seed:
            asyncio.run(owner.add("Deployment target\n" + FACT))
            store.put(ns, key, {"target": FACT})
        else:
            # Fresh Strands session; same memory scope injects results automatically.
            fake = FakeConverse()
            app = make_strands(fake, path, "memory-new-session", False, memory_manager=owner)
            assert not app.messages
            assert str(app(ASK)).strip() == FACT and FACT in fake.requests[-1][1]
            assert FACT not in str(app.messages[:-1])  # injected input isn't durable user history
            other = make_strands(FakeConverse(), path, "other-actor", False, memory_manager=memory("actor-2"))
            assert str(other(ASK)).strip() == "UNKNOWN"
            # Explicit BaseStore read; no checkpoint or prompt injection implied.
            assert store.get(ns, key).value == {"target": FACT}
            assert store.get(("actor-2", "preferences"), key) is None
            print("Memory: new Strands session injected scoped memory; SQLite BaseStore explicitly read scoped record")

    def pause(s: GraphState):
        result = interrupt({"cursor": s["cursor"]})
        return {"cursor": result}

    cfg = {"configurable": {"thread_id": "pause-demo"}}
    with SqliteSaver.from_conn_string(str(path / "pause.sqlite")) as saver:
        app = (StateGraph(GraphState).add_node("wait", pause).add_edge(START, "wait")
               .add_edge("wait", END).compile(checkpointer=saver))
        if seed:
            out = app.invoke({"cursor": "waiting"}, config=cfg, durability="sync")
            assert out["__interrupt__"][0].value == {"cursor": "waiting"}
        else:
            assert app.get_state(cfg).next == ("wait",)
            out = app.invoke(Command(resume="approved"), config=cfg, durability="sync")
            assert out["cursor"] == "approved"
            print("LangGraph interrupt: resumed pending node from SQLite with Command(resume=...)")


def main(path, phase):
    seed = phase == "seed"
    assert sum(len(text) for _, text in SEED) > 2000
    fake = FakeConverse(reject_uncompacted=True)
    strands = make_strands(fake, path, "rollout-1", seed)
    assert strands.state.get("cursor") == "review"
    print("Strands", phase, check(fake, seed, str(strands(ASK)).strip()), flush=True)
    assert asyncio.run(has_archive_fact(strands))
    assert str(make_strands(FakeConverse(), path, "different-session", False)(ASK)).strip() == "UNKNOWN"

    for name, build in (("LangGraph", graph_app), ("LangChain", chain_app)):
        fake = FakeConverse(reject_uncompacted=True)
        model = ChatBedrockConverse(model_id=MODEL, client=fake, bedrock_client=object())
        config = {"configurable": {"thread_id": "rollout-1"}}
        with SqliteSaver.from_conn_string(str(path / f"{name}.sqlite")) as saver:
            app = build(model, saver)
            if seed:
                payload = {"messages": SEED + [("user", ASK)], "cursor": "review"}
            else:
                assert app.get_state(config).values["cursor"] == "review"
                payload = {"messages": [("user", ASK)]}
            out = app.invoke(payload, config=config)
            assert out["cursor"] == "review"
            assert any(RAW in str(cp.values.get("messages")) for cp in app.get_state_history(config))
            print(name, phase, check(fake, seed, out["messages"][-1].text), flush=True)
            fresh = app.invoke({"messages": [("user", ASK)]}, config={"configurable": {"thread_id": "fresh"}})
            assert fresh["messages"][-1].text == "UNKNOWN"

    extra_tests(path, seed)


if __name__ == "__main__":
    main(Path(sys.argv[2]), sys.argv[1])
