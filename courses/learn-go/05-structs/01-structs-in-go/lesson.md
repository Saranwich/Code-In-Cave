# Structs in Go

A `struct` groups related fields of different types into a single composite value. You define its shape once with `type` and create instances using a struct literal.

```go
type book struct {
	title string
	pages int
}

guide := book{
	title: "Go in Practice",
	pages: 240,
}
```

Any field omitted from a struct literal receives its type's zero value (`0`, `""`, or `false`).

## Assignment

Define a struct for outgoing text messages and a constructor helper:

- Add `phoneNumber int` and `message string` fields to `messageToSend`.
- Complete `newMessage(phone int, msg string) messageToSend` to return an initialized `messageToSend`.
