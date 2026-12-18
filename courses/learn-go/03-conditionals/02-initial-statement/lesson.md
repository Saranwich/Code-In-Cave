# Initial Statement of an If Block

An `if` statement in Go can begin with a short initial statement separated from the condition by a semicolon. Any variable declared there exists only inside that `if` / `else if` / `else` chain.

```go
if size := len(payload); size > maxBytes {
	return "payload too large"
} else if size == 0 {
	return "empty payload"
}
```

Scoping helper variables tightly to the conditional keeps surrounding function scopes uncluttered and makes intent obvious.

## Assignment

Implement `validateEmail` using an `if` initial statement to store `length := len(email)`.

- If `length == 0`, return `"invalid: empty"`.
- Else if `length > maxLen`, return `"invalid: too long"`.
- Otherwise, return `"valid"`.
