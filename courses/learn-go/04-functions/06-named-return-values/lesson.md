# Named Return Values

Go allows you to give names to a function's return parameters right in its signature. Named returns act as pre-declared local variables initialized to their zero values, documenting what each returned value represents.

```go
func splitDuration(totalSeconds int) (minutes, seconds int) {
	minutes = totalSeconds / 60
	seconds = totalSeconds % 60
	return minutes, seconds
}
```

Although a bare `return` works with named returns, returning the values explicitly (`return minutes, seconds`) keeps longer functions easier to follow.

## Assignment

Implement `yearsUntilEvents(age int) (yearsUntilAdult, yearsUntilCarRental int)`.

- Set `yearsUntilAdult` to `18 - age`, or `0` if `age >= 18`.
- Set `yearsUntilCarRental` to `25 - age`, or `0` if `age >= 25`.
- Return both named values.
