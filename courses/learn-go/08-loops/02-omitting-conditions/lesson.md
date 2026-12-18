# Omitting Conditions

Any of the three clauses in a Go `for` loop can be left blank. Omitting the middle condition (`for i := 0; ; i++`) runs indefinitely until you explicitly exit with `break` or `return`.

```go
func firstPowerOver(limit int) int {
	val := 1
	for step := 0; ; step++ {
		if val > limit {
			return step
		}
		val *= 2
	}
}
```

This form is handy when the stopping rule depends on work computed inside the loop body.

## Assignment

Implement `maxMessages(thresh int) int` using a `for i := 0; ; i++` loop without a condition clause:

- Message `i` (0-indexed) costs `100 + i` cents.
- Accumulate the running cost and stop as soon as adding message `i` exceeds `thresh`.
- Return the maximum number of whole messages that fit within `thresh` cents.
