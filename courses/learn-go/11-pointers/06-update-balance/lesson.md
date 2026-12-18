# Update Balance

Functions that mutate state through a pointer often validate inputs first and return an `error`. If validation fails, return the error without changing the struct so callers never see a half-updated state.

```go
func spendCredits(a *account, cost int) error {
	if a.credits < cost {
		return errors.New("not enough credits")
	}
	a.credits -= cost
	return nil
}
```

Checking invariants before mutating keeps pointer-based APIs predictable and safe.

## Assignment

Implement `updateBalance(c *customer, t transaction) error`:

- If `t.transactionType` is `transactionDeposit`, add `t.amount` to `c.balance` and return `nil`.
- If `t.transactionType` is `transactionWithdrawal`, return an error without changing `c.balance` when `c.balance < t.amount`; otherwise subtract `t.amount` and return `nil`.
- For any unknown `transactionType`, return a non-nil error without changing `c.balance`.
