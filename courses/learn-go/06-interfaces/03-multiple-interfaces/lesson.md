# Multiple Interfaces

A single Go struct can satisfy any number of small interfaces at once. Keeping interfaces focused on one or two methods makes types easy to reuse across unrelated packages.

```go
type logger interface {
	log() string
}

type closer interface {
	close() bool
}

type session struct{ id string }

func (s session) log() string { return "session:" + s.id }
func (s session) close() bool { return true }
```

Here, `session` satisfies both `logger` and `closer` without tying the two interfaces together.

## Assignment

Implement both the `expense` and `formatter` interfaces on `email`:

- Add `cost() int` on `email`: return `len(e.body) * 2` if `e.isSubscribed` is `true`, otherwise `len(e.body) * 5`.
- Add `format() string` on `email`: return `fmt.Sprintf("'%s' | Subscribed", e.body)` when subscribed, otherwise `fmt.Sprintf("'%s' | Not Subscribed", e.body)`.
