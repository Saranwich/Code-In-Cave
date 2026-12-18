# Calculate Balance

Conditionals protect state transitions by verifying preconditions before updating a value. Checking edge cases—such as invalid inputs or insufficient funds—prevents balances from slipping into impossible negative states.

```go
if withdrawal <= 0 {
	return balance, "ignored"
}
if balance >= withdrawal {
	return balance - withdrawal, "withdrawn"
}
return balance, "declined"
```

Keep each condition ordered from invalid input to valid approval to fallback rejection.

## Assignment

Implement `purchase` to deduct `cost` from `balance` only when the transaction is valid and affordable.

- If `cost <= 0`, return `(balance, "invalid cost")`.
- If `balance >= cost`, return `(balance - cost, "approved")`.
- Otherwise, return `(balance, "insufficient funds")`.
