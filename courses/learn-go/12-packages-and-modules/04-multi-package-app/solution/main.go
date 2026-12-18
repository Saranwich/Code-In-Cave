package main

import (
	"example.com/shop/formatter"
	"example.com/shop/pricing"
)

func checkoutTotal(cents int, discountPercent int) string {
	discounted := pricing.ApplyDiscount(cents, discountPercent)
	return formatter.FormatCents(discounted)
}
