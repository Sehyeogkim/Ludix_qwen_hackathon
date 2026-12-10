"""Failure-recovery memory.

Episode logs (episodes / events / recoveries) become Markdown cards, AutoRAG lite indexes them with
Qwen3-Embedding-0.6B, and at a failure the orchestrator gets: the best cards after a utility rerank, one lesson card,
contrast pairs, and a few lines of advice from qwen3.8-flash.

    store = MemoryStore("runs/mem/learn")          # empty store for learning mode
    store.add_episode(episode, events, recoveries) # learning: cards + index updated after every episode
    b = store.bundle(query_failure(...), mode="failure", failure_type="grasp_miss", target="tomato sauce")
    advice = Advisor().advise(b)
    store.snapshot("runs/mem/frozen_ep20")         # frozen copy for evaluation
"""
from .situation import query_failure, query_start, rel_bin, situation_sentence, pattern_of
from .utility import own_score
from .store import MemoryStore
from .retrieval import rerank, to_prompt
from .advisor import Advisor
from .memory_md import memory_md

__all__ = ["MemoryStore", "Advisor", "query_failure", "query_start", "rel_bin", "situation_sentence", "pattern_of",
           "own_score", "rerank", "to_prompt", "memory_md"]
