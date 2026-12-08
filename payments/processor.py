"""Payment processing for the online payment system (TSP-1).

An in-memory processor supporting charge, refund and idempotent retries.
Amounts are handled as integer minor units (e.g. cents) to avoid float errors.
"""

import enum
import re
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone


class PaymentError(Exception):
    """Raised when a payment request is invalid or cannot be processed."""


class PaymentStatus(enum.Enum):
    SUCCEEDED = "succeeded"
    DECLINED = "declined"
    REFUNDED = "refunded"
    PARTIALLY_REFUNDED = "partially_refunded"


@dataclass
class Payment:
    id: str
    amount: int
    currency: str
    card_last4: str
    status: PaymentStatus
    created_at: datetime
    refunded_amount: int = 0
    idempotency_key: str | None = field(default=None, repr=False)


SUPPORTED_CURRENCIES = frozenset({"USD", "EUR", "GBP"})


def _luhn_valid(number: str) -> bool:
    total = 0
    for i, ch in enumerate(reversed(number)):
        digit = int(ch)
        if i % 2 == 1:
            digit *= 2
            if digit > 9:
                digit -= 9
        total += digit
    return total % 10 == 0


class PaymentProcessor:
    def __init__(self):
        self._payments: dict[str, Payment] = {}
        self._by_idempotency_key: dict[str, Payment] = {}

    def charge(
        self,
        amount: int,
        currency: str,
        card_number: str,
        idempotency_key: str | None = None,
    ) -> Payment:
        """Charge a card. Repeating a call with the same idempotency key
        returns the original payment instead of charging again."""
        if idempotency_key and idempotency_key in self._by_idempotency_key:
            return self._by_idempotency_key[idempotency_key]

        if not isinstance(amount, int) or isinstance(amount, bool) or amount <= 0:
            raise PaymentError("amount must be a positive integer in minor units")
        currency = (currency or "").upper()
        if currency not in SUPPORTED_CURRENCIES:
            raise PaymentError(f"unsupported currency: {currency!r}")
        digits = re.sub(r"[ -]", "", card_number or "")
        if not (digits.isdigit() and 12 <= len(digits) <= 19 and _luhn_valid(digits)):
            raise PaymentError("invalid card number")

        payment = Payment(
            id=f"pay_{uuid.uuid4().hex[:16]}",
            amount=amount,
            currency=currency,
            card_last4=digits[-4:],
            status=PaymentStatus.SUCCEEDED,
            created_at=datetime.now(timezone.utc),
            idempotency_key=idempotency_key,
        )
        self._payments[payment.id] = payment
        if idempotency_key:
            self._by_idempotency_key[idempotency_key] = payment
        return payment

    def get(self, payment_id: str) -> Payment:
        try:
            return self._payments[payment_id]
        except KeyError:
            raise PaymentError(f"payment not found: {payment_id}") from None

    def refund(self, payment_id: str, amount: int | None = None) -> Payment:
        """Refund part or all of the remaining balance of a payment."""
        payment = self.get(payment_id)
        remaining = payment.amount - payment.refunded_amount
        if amount is None:
            amount = remaining
        if not isinstance(amount, int) or isinstance(amount, bool) or amount <= 0:
            raise PaymentError("refund amount must be a positive integer")
        if amount > remaining:
            raise PaymentError("refund amount exceeds remaining payment balance")

        payment.refunded_amount += amount
        payment.status = (
            PaymentStatus.REFUNDED
            if payment.refunded_amount == payment.amount
            else PaymentStatus.PARTIALLY_REFUNDED
        )
        return payment
