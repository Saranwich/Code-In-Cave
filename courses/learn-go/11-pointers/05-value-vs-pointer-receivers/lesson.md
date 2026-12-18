# Value vs Pointer Receivers

A value receiver `(t Type)` gets a copy of the struct, so any mutation inside the method disappears as soon as the method returns. A pointer receiver `(t *Type)` points to the original struct, so changes stick.

```go
type lamp struct {
	on bool
}

func (l lamp) turnOnBuggy() { l.on = true }  // edits a copy!
func (l *lamp) turnOn()     { l.on = true }  // edits the real lamp
```

Use a pointer receiver whenever a method modifies state, and a value receiver when it only reads fields.

## Assignment

The `counter.increment()` method in `main.go` currently uses a value receiver, so increments are lost:

- Change `increment()` to use a pointer receiver `(c *counter)` so calls persist on the counter.
- Keep `value() int` returning the current `c.count`.
