# Switch

Go's `switch` statement compares a value against multiple cases cleanly without long `else if` chains. Unlike C or Java, Go exits the `switch` automatically after a matching case—there is no implicit fallthrough and no `break` keyword needed.

```go
switch role {
case "admin":
	return 100
case "editor":
	return 50
default:
	return 10
}
```

The `default` case runs whenever none of the explicit cases match.

## Assignment

Implement `planPrice` using a `switch` statement on `plan`.

- `"basic"` returns `10`.
- `"pro"` returns `30`.
- `"enterprise"` returns `100`.
- Any other value (`default`) returns `0`.
