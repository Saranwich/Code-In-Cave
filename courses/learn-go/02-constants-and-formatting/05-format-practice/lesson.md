# Format Practice

Combining multiple format verbs in a single `fmt.Sprintf` template is the standard way to build logs, status lines, and alerts in Go. When you need a literal `%` character inside the template, escape it as `%%`.

```go
func diskReport(device string, usedGB int, pct float64) string {
	return fmt.Sprintf("disk=%s used=%dGB (%.1f%%)", device, usedGB, pct)
}
// diskReport("nvme0", 42, 68.45) -> "disk=nvme0 used=42GB (68.5%)"
```

Keep argument order matched one-to-one with the verbs in the format string.

## Assignment

Implement `buildBanner` to format a status notification banner using `fmt.Sprintf`.

- Return `"[<service>] <alerts> active alerts | uptime: <uptime>%"`.
- Format `uptime` to 2 decimal places (`%.2f`) and include a trailing literal `%`.
- Example: `buildBanner("Billing", 3, 99.956)` returns `"[Billing] 3 active alerts | uptime: 99.96%"`.
