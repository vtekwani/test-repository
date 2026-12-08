# test-repository

## Payment processing (TSP-1)

`payments.PaymentProcessor` provides an in-memory payment flow:

- `charge(amount, currency, card_number, idempotency_key=None)` – validates the amount (integer minor units), currency (USD/EUR/GBP) and card number (Luhn); idempotency keys make retries safe.
- `get(payment_id)`
- `refund(payment_id, amount=None)` – full or partial refunds, never exceeding the paid amount.

Run tests: `python3 -m unittest discover -s tests -t .`
