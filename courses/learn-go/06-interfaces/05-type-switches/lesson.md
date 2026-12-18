# Type Switches

When an interface can hold one of several concrete types, a type switch (`switch v := x.(type)`) dispatches cleanly without repetitive `if` assertions. Each `case` binds `v` to that concrete type automatically.

```go
func labelShape(s shape) string {
	switch v := s.(type) {
	case circle:
		return fmt.Sprintf("circle(r=%.1f)", v.radius)
	case square:
		return fmt.Sprintf("square(s=%.1f)", v.side)
	default:
		return "other"
	}
}
```

The `default` branch safely catches any unmatched concrete type as well as a `nil` interface.

## Assignment

Implement `getExpenseReport(e expense) (string, float64)` using a type switch:

- For `case email`, return `v.toAddress` and `v.cost()`.
- For `case sms`, return `v.toPhoneNumber` and `v.cost()`.
- For `default`, return `""` and `0.0`.
