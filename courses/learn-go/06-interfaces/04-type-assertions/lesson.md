# Type Assertions

A type assertion extracts the underlying concrete value stored inside an interface. Always use the two-value "comma-ok" form so a mismatch returns `false` instead of panicking.

```go
type shape interface {
	area() float64
}

func radiusIfCircle(s shape) (float64, bool) {
	c, ok := s.(circle)
	if !ok {
		return 0, false
	}
	return c.radius, true
}
```

When `ok` is `true`, `c` has the concrete `circle` type and all of its fields become accessible.

## Assignment

Inspect the `expense` interface inside `getExpenseReport(e expense) (string, float64)` using type assertions:

- If `e` holds an `email`, return `em.toAddress` and `em.cost()`.
- If `e` holds an `sms`, return `s.toPhoneNumber` and `s.cost()`.
- For any other concrete type, return `""` and `0.0`.
