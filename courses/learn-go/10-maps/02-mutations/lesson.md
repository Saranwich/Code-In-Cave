# Map Mutations & Comma-Ok

Looking up a missing key in a map returns the value type's zero value instead of failing. To tell whether a key actually exists, use the two-value "comma-ok" form, and remove entries with `delete(m, key)`.

```go
scores := map[string]int{"alice": 0, "bob": 12}

val, ok := scores["alice"] // val == 0, ok == true
_, exists := scores["zoe"] // exists == false
```

Deleting a key mutates the map in place and is a safe no-op if the key is absent.

```go
delete(scores, "bob")
```

## Assignment

Implement `deleteIfNecessary(users map[string]user, name string) (deleted bool, err error)`:

- Look up `name` in `users` using the comma-ok idiom; if not found, return `false` and a non-nil error.
- If the user's `scheduledForDeletion` is `true`, remove `name` from `users` with `delete` and return `true, nil`.
- If `scheduledForDeletion` is `false`, leave `users` untouched and return `false, nil`.
