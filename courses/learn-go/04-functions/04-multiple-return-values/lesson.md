# Multiple Return Values

A Go function can return more than one value by wrapping its return types in parentheses. Callers unpack all returned values at once on the left-hand side of `:=` or `=`.

```go
func minMax(a, b int) (int, int) {
	if a < b {
		return a, b
	}
	return b, a
}

low, high := minMax(9, 4) // 4, 9
```

Multiple return values are one of Go's signature idioms, powering everything from math helpers to error handling.

## Assignment

Implement `divideAndRemainder(a, b int) (int, int)` to return two integers at once.

- Return the integer quotient `a / b` as the first value.
- Return the remainder `a % b` as the second value.
