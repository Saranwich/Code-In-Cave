# Custom Packages Together

Real Go projects split responsibilities into small, focused packages—for example, one package for business calculations and another for formatting output—then wire them together from `main`.

```go
package main

import (
	"example.com/app/calc"
	"example.com/app/render"
)

func summary(raw int) string {
	return render.Label(calc.Normalize(raw))
}
```

Check `formatter/formatter.go` and `go.mod` in the editor to see the existing currency helper and module path.

## Assignment

Complete both `pricing/pricing.go` and `main.go` to wire the two packages together:

- In `pricing/pricing.go`, implement `ApplyDiscount(cents int, percent int) int`: return `cents` if `percent <= 0`, return `0` if `percent >= 100`, otherwise return `cents - (cents*percent)/100`.
- In `main.go`, import `"example.com/shop/pricing"` and `"example.com/shop/formatter"`.
- Implement `checkoutTotal(cents int, discountPercent int) string` by applying the discount first, then formatting the result with `formatter.FormatCents`.
