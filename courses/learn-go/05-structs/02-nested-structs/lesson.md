# Nested Structs in Go

A struct field can hold another struct type, letting you model hierarchical data cleanly. You read inner fields by chaining the dot operator from the outer value inward.

```go
type address struct {
	city string
	zip  string
}

type order struct {
	id       int
	shipping address
}

city := order{id: 7, shipping: address{city: "Bangkok"}}.shipping.city
```

If a nested struct is omitted during initialization, all of its own fields start at their zero values.

## Assignment

Validate that a `messageToSend` has complete sender and recipient info in `canSendMessage(m messageToSend) bool`:

- Return `false` if `m.sender.name` or `m.recipient.name` is `""`.
- Return `false` if `m.sender.number` or `m.recipient.number` is `0`.
- Return `true` when all four nested fields are present.
