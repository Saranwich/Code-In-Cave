# Count Instances

Because reading a missing key from a `map[string]int` returns `0`, incrementing `counts[k]++` automatically creates the entry starting at `1`.

```go
counts := make(map[string]int)
counts["go"]++ // now 1
counts["go"]++ // now 2
```

When you only want to count keys from a fixed allowlist, guard the increment with a comma-ok check so unknown keys are never added.

```go
if _, ok := allowed[name]; ok {
	allowed[name]++
}
```

## Assignment

Implement `updateCounts(messagedUsers []string, validUsers map[string]int)`:

- Loop over every username in `messagedUsers`.
- If the username already exists as a key in `validUsers`, increment its value by `1`.
- Ignore any username not already present in `validUsers`—do not add new keys to the map.
