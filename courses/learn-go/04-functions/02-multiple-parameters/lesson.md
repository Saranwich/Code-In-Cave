# Multiple Parameters

When consecutive parameters share the same type, Go lets you omit the type from all but the last parameter in that group. This keeps multi-parameter signatures concise without sacrificing clarity.

```go
func add(a, b int) int {
	return a + b
}

func labelRange(prefix string, start, end int) string {
	return prefix
}
```

Here, both `a` and `b` are `int`, while `prefix` is `string` and both `start` and `end` are `int`.

## Assignment

Implement `monthlyBill` using Go's grouped parameter syntax.

- Keep the signature `func monthlyBill(costPerSend, numLastMonth, numThisMonth int) int`.
- Return the combined bill across both months: `costPerSend * (numLastMonth + numThisMonth)`.
