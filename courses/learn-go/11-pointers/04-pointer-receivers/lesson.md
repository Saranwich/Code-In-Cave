# Pointer Receivers

A method can declare a pointer receiver `(t *Type)` so it receives the address of the struct rather than a copy. Any field edits inside the method persist on the caller's value.

```go
type car struct {
	color string
}

func (c *car) repaint(next string) {
	c.color = next
}
```

Even when called on a non-pointer variable like `myCar.repaint("blue")`, Go automatically takes `&myCar` for you.

## Assignment

Implement `func (e *email) setMessage(newMessage string)`:

- Update `e.message` to `newMessage` using the pointer receiver.
- Keep `fromAddress` and `toAddress` unchanged.
