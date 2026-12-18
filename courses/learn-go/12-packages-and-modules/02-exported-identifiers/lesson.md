# Exported vs Unexported

Go controls visibility by capitalization instead of `public` or `private` keywords. Any type, function, method, or field starting with an uppercase letter is exported to other packages; lowercase names stay unexported (package-private).

```go
package token

func Parse(raw string) string { // exported
	return normalize(raw)
}

func normalize(s string) string { // unexported helper
	return s
}
```

Exposing only the minimum public surface keeps internal helpers free to change without breaking callers.

## Assignment

Fix visibility in `vault/vault.go` so `main.go` compiles and passes all tests:

- Export the constructor `New(raw string) Vault` and method `(v Vault) Secret() string`.
- Keep `raw` and the helper function `internalMask` unexported (lowercase).
