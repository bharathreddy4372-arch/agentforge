import time
import asyncio
from typing import Any, Tuple

class FailureInjectionEngine:
    """
    Controlled Failure Injection Engine for Demonstration Scenarios.
    Supports transient HTTP 503, tool argument errors, and rate limits
    to demonstrate genuine Self-Healing workflows.
    """
    def __init__(self):
        # Keeps track of attempt counters per execution key
        self.attempts: dict[str, int] = {}

    def reset(self, key: str = "default"):
        if key in self.attempts:
            del self.attempts[key]

    async def execute_with_fault_injection(
        self,
        key: str,
        operation_name: str,
        failure_type: str = "http_503_transient",
        fail_count_limit: int = 1
    ) -> Tuple[bool, dict[str, Any], int]:
        """
        Executes a simulated or actual tool call with controlled fault injection.
        Returns (success: bool, payload: dict, attempt_number: int)
        """
        current_attempt = self.attempts.get(key, 0) + 1
        self.attempts[key] = current_attempt

        # If attempts are within the failure count limit, fail deterministically
        if current_attempt <= fail_count_limit:
            if failure_type == "http_503_transient":
                await asyncio.sleep(0.4)
                return False, {
                    "status_code": 503,
                    "error": "ServiceUnavailableError: Upstream endpoint temporarily unreachable (HTTP 503)",
                    "error_category": "TRANSIENT_NETWORK_FAILURE",
                    "recoverable": True,
                    "recommended_action": "APPLY_EXPONENTIAL_BACKOFF_AND_RETRY",
                    "operation": operation_name,
                    "attempt": current_attempt
                }, current_attempt
            
            elif failure_type == "rate_limit_429":
                await asyncio.sleep(0.3)
                return False, {
                    "status_code": 429,
                    "error": "RateLimitExceeded: Model token budget per minute exceeded (HTTP 429)",
                    "error_category": "RATE_LIMITING",
                    "recoverable": True,
                    "recommended_action": "ROUTE_TO_SECONDARY_MODEL_OR_BACKOFF",
                    "operation": operation_name,
                    "attempt": current_attempt
                }, current_attempt

            elif failure_type == "invalid_arguments":
                await asyncio.sleep(0.2)
                return False, {
                    "status_code": 400,
                    "error": "ValidationError: Missing required parameter 'record_id' in payload",
                    "error_category": "INVALID_TOOL_ARGUMENTS",
                    "recoverable": True,
                    "recommended_action": "AUTONOMOUS_ARGUMENT_CORRECTION",
                    "operation": operation_name,
                    "attempt": current_attempt
                }, current_attempt

        # After fail_count_limit reached, operation succeeds
        await asyncio.sleep(0.5)
        return True, {
            "status_code": 200,
            "status": "success",
            "operation": operation_name,
            "attempt": current_attempt,
            "data": {
                "message": f"Operation '{operation_name}' completed successfully after recovery",
                "timestamp": time.time(),
                "records_processed": 18,
                "latency_ms": 320
            }
        }, current_attempt

fault_injector = FailureInjectionEngine()
