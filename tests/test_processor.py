import unittest

from payments import PaymentError, PaymentProcessor, PaymentStatus

VALID_CARD = "4242 4242 4242 4242"


class ChargeTests(unittest.TestCase):
    def setUp(self):
        self.processor = PaymentProcessor()

    def test_successful_charge(self):
        p = self.processor.charge(1000, "usd", VALID_CARD)
        self.assertEqual(p.status, PaymentStatus.SUCCEEDED)
        self.assertEqual(p.currency, "USD")
        self.assertEqual(p.card_last4, "4242")
        self.assertIs(self.processor.get(p.id), p)

    def test_invalid_amount(self):
        for bad in (0, -5, 10.5, True, None):
            with self.assertRaises(PaymentError):
                self.processor.charge(bad, "USD", VALID_CARD)

    def test_unsupported_currency(self):
        with self.assertRaises(PaymentError):
            self.processor.charge(100, "XYZ", VALID_CARD)

    def test_invalid_card(self):
        for bad in ("4242 4242 4242 4241", "abcd", "", None, "1234"):
            with self.assertRaises(PaymentError):
                self.processor.charge(100, "USD", bad)

    def test_idempotency_key_returns_same_payment(self):
        a = self.processor.charge(100, "USD", VALID_CARD, idempotency_key="k1")
        b = self.processor.charge(100, "USD", VALID_CARD, idempotency_key="k1")
        self.assertIs(a, b)
        c = self.processor.charge(100, "USD", VALID_CARD, idempotency_key="k2")
        self.assertIsNot(a, c)


class RefundTests(unittest.TestCase):
    def setUp(self):
        self.processor = PaymentProcessor()
        self.payment = self.processor.charge(1000, "USD", VALID_CARD)

    def test_full_refund_default(self):
        p = self.processor.refund(self.payment.id)
        self.assertEqual(p.status, PaymentStatus.REFUNDED)
        self.assertEqual(p.refunded_amount, 1000)

    def test_partial_then_remaining_refund(self):
        p = self.processor.refund(self.payment.id, 400)
        self.assertEqual(p.status, PaymentStatus.PARTIALLY_REFUNDED)
        p = self.processor.refund(self.payment.id, 600)
        self.assertEqual(p.status, PaymentStatus.REFUNDED)

    def test_over_refund_rejected(self):
        self.processor.refund(self.payment.id, 800)
        with self.assertRaises(PaymentError):
            self.processor.refund(self.payment.id, 300)

    def test_invalid_refund_amount(self):
        with self.assertRaises(PaymentError):
            self.processor.refund(self.payment.id, 0)

    def test_unknown_payment(self):
        with self.assertRaises(PaymentError):
            self.processor.refund("pay_missing")


if __name__ == "__main__":
    unittest.main()
