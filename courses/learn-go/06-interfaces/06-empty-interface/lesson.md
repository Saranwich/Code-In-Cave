# The Empty Interface

The empty interface `interface{}` declares zero methods, so every Go type satisfies it automatically. Modern Go provides `any` as a built-in alias for `interface{}` for cleaner signatures.

```go
func kindOf(x any) string {
	switch x.(type) {
	case int:
		return "number"
	case string:
		return "text"
	default:
		return "other"
	}
}
```

Reach for `any` sparingly—only when you genuinely must accept values of unknown types, such as logging or generic formatting.

## Assignment

Implement `describe(val any) string` to inspect arbitrary values:

- For `int`, return `fmt.Sprintf("int: %d", v)`.
- For `string`, return `fmt.Sprintf("string: %s", v)`.
- For `bool`, return `fmt.Sprintf("bool: %t", v)`.
- For any other type (including `nil`), return `"unknown"`.
