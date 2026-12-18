# Early Returns

Idiomatic Go favors **guard clauses**—short `if` checks at the top of a function that return early on invalid inputs or errors. Returning early eliminates deep `else` nesting and keeps the normal execution path aligned to the left.

```go
func parsePort(port int) (int, error) {
	if port <= 0 {
		return 0, errors.New("port must be positive")
	}
	return port, nil
}
```

When no error occurs, return `nil` as the `error` value.

## Assignment

Implement `divide(dividend, divisor int) (int, error)` using an early return guard clause.

- Import `"errors"`.
- If `divisor == 0`, return `0, errors.New("cannot divide by zero")` immediately.
- Otherwise, return `dividend / divisor, nil`.
