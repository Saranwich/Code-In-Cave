# Clean Package APIs

In Go, callers always qualify exported names with the package name (`http.Client`, `strings.Split`). Because of that, package names should be short and lowercase, and exported identifiers should never repeat the package name—a pitfall called *stuttering*.

```go
// Good: reads cleanly at call sites
mathutil.Clamp(val, 0, 100)

// Stuttering: repeats the package name
mathutil.MathUtilClamp(val, 0, 100)
```

Designing exported names alongside their package name keeps call sites crisp and idiomatic.

## Assignment

Implement `Clamp(val, min, max int) int` inside `mathutil/clamp.go`:

- Return `min` if `val < min`.
- Return `max` if `val > max`.
- Otherwise return `val` unchanged.
