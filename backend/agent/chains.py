import os
from pathlib import Path
from dotenv import load_dotenv
from langchain_groq import ChatGroq
try:
    from backend.agent.prompt import prompt_template
    from backend.agent.tools import run_sql, predict_index_benefit, predict_query_time, detect_anomaly
except ImportError:
    from agent.prompt import prompt_template
    from agent.tools import run_sql, predict_index_benefit, predict_query_time, detect_anomaly

load_dotenv()
load_dotenv(dotenv_path=Path(__file__).parent / ".env")

tools = [run_sql, predict_index_benefit, detect_anomaly, predict_query_time]

_agent_chain = None


def get_agent_chain():
    """Lazily initialize the Groq LLM and tool-bound chain so server startup never crashes if GROQ_API_KEY is added later."""
    global _agent_chain
    if _agent_chain is None:
        api_key = os.getenv("GROQ_API_KEY", "").strip()
        if not api_key:
            raise RuntimeError(
                "GROQ_API_KEY is not configured. Please add GROQ_API_KEY in Render Environment Variables."
            )
        llm = ChatGroq(model="openai/gpt-oss-120b", temperature=0, api_key=api_key)
        llm_with_tools = llm.bind_tools(tools)
        _agent_chain = prompt_template | llm_with_tools
    return _agent_chain
