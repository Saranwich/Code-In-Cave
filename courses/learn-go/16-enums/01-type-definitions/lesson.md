# Type Definitions

Go does not have a dedicated `enum` keyword. Instead, you define a **named type** backed by a primitive type and declare typed constants for its valid values.

Because a defined type is distinct from its underlying type, a plain `string` variable cannot be passed accidentally where an enum type is expected:

```go
type Role string

const (
	RoleAdmin  Role = "admin"
	RoleMember Role = "member"
)

func canDelete(r Role) bool {
	return r == RoleAdmin
}
```

Grouping related constants under a distinct type documents allowed states clearly and catches mix-ups at compile time.

## Assignment

Define the `EmailStatus` constants and implement `canRetry(s EmailStatus) bool`:

- Set `StatusPending`, `StatusSent`, and `StatusFailed` to `"pending"`, `"sent"`, and `"failed"` with type `EmailStatus`.
- Return `true` from `canRetry` only when `s` is `StatusFailed`, and `false` for all other values.
