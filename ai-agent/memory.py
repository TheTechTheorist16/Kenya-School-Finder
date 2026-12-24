from collections import OrderedDict
from datetime import datetime, timezone
import hashlib
import hmac
import secrets
from threading import Lock
from typing import Optional
from uuid import uuid4


class ConversationStore:
    """Thread-safe bounded in-memory conversation store keyed by session_id."""

    def __init__(self, max_sessions: int = 200, max_messages: int = 20):
        self.max_sessions = max(1, max_sessions)
        self.max_messages = max(2, max_messages)
        self._sessions: OrderedDict[str, dict] = OrderedDict()
        self._lock = Lock()

    def ensure_session(self, session_id: Optional[str] = None) -> str:
        with self._lock:
            sid = (session_id or "").strip() or str(uuid4())
            if sid in self._sessions:
                self._sessions.move_to_end(sid)
            else:
                now = datetime.now(timezone.utc).isoformat()
                self._sessions[sid] = {
                    "session_id": sid,
                    "created_at": now,
                    "updated_at": now,
                    "messages": [],
                }
                while len(self._sessions) > self.max_sessions:
                    self._sessions.popitem(last=False)
            return sid

    def create_session(self) -> tuple[str, str]:
        """Create a session and return its ID plus a one-time access capability."""
        sid = str(uuid4())
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        with self._lock:
            now = datetime.now(timezone.utc).isoformat()
            self._sessions[sid] = {
                "session_id": sid,
                "created_at": now,
                "updated_at": now,
                "messages": [],
                "access_token_hash": token_hash,
            }
            while len(self._sessions) > self.max_sessions:
                self._sessions.popitem(last=False)
        return sid, token

    def authorizes(self, session_id: str, token: Optional[str]) -> bool:
        if not token:
            return False
        supplied_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        with self._lock:
            session = self._sessions.get(session_id)
            stored_hash = session.get("access_token_hash") if session else None
            return bool(
                stored_hash
                and hmac.compare_digest(stored_hash, supplied_hash)
            )

    def has_session(self, session_id: str) -> bool:
        with self._lock:
            return session_id in self._sessions

    def get_messages(self, session_id: str) -> list[dict[str, str]]:
        with self._lock:
            session = self._sessions.get(session_id)
            if not session:
                return []
            self._sessions.move_to_end(session_id)
            return [dict(m) for m in session["messages"]]

    def get_session(self, session_id: str) -> Optional[dict]:
        with self._lock:
            session = self._sessions.get(session_id)
            if not session:
                return None
            self._sessions.move_to_end(session_id)
            return {
                "session_id": session["session_id"],
                "created_at": session["created_at"],
                "updated_at": session["updated_at"],
                "message_count": len(session["messages"]),
                "messages": [dict(m) for m in session["messages"]],
            }

    def append_message(self, session_id: str, role: str, content: str) -> None:
        if role not in {"user", "assistant"}:
            raise ValueError(f"Unsupported conversation role: {role}")
        cleaned = (content or "").strip()
        if not cleaned:
            return
        with self._lock:
            if session_id not in self._sessions:
                now = datetime.now(timezone.utc).isoformat()
                self._sessions[session_id] = {
                    "session_id": session_id,
                    "created_at": now,
                    "updated_at": now,
                    "messages": [],
                }
                while len(self._sessions) > self.max_sessions:
                    self._sessions.popitem(last=False)
            session = self._sessions[session_id]
            session["messages"].append({"role": role, "content": cleaned})
            if len(session["messages"]) > self.max_messages:
                session["messages"] = session["messages"][-self.max_messages:]
            session["updated_at"] = datetime.now(timezone.utc).isoformat()
            self._sessions.move_to_end(session_id)

    def delete_session(self, session_id: str) -> bool:
        with self._lock:
            if session_id in self._sessions:
                del self._sessions[session_id]
                return True
            return False

    def list_session_count(self) -> int:
        with self._lock:
            return len(self._sessions)
