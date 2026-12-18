# Maps in Go

A map stores key-value pairs for fast lookups by key, written `map[K]V`. Always initialize a map with `make` or a map literal before inserting entries—writing to a `nil` map triggers a runtime panic.

```go
ages := make(map[string]int)
ages["Maya"] = 24
ages["Liam"] = 31
```

You can also create a populated map directly with a literal.

```go
ports := map[string]int{
	"http":  80,
	"https": 443,
}
```

## Assignment

Implement `getUserMap(names []string, phoneNumbers []int) (map[string]user, error)`:

- If `names` and `phoneNumbers` have different lengths, return `nil` and a non-nil error.
- Initialize a `map[string]user` using `make`.
- Map each `names[i]` to a `user{name: names[i], phoneNumber: phoneNumbers[i]}` and return the map with a `nil` error.
