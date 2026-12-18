# Send Message

Combining embedded structs with methods lets an outer type reuse configuration fields cleanly inside its own behavior. Promoted fields behave just like fields declared directly on the receiver.

```go
type Plan struct {
	MaxUploads int
}

type Account struct {
	Handle string
	Plan
}

func (a Account) CanUpload(count int) bool {
	return count <= a.MaxUploads
}
```

## Assignment

Practice combining embedding and methods on `User`:

- Embed `Membership` inside `User` alongside `Name string`.
- Implement `SendMessage(msg string, limit int) (string, bool)` on `User`.
- Return `(msg, true)` only when `len(msg) <= u.MessageCharLimit` and `len(msg) <= limit`; otherwise return `("", false)`.
