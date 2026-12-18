package main

import (
	"testing"

	"example.com/shop/pricing"
)

func TestApplyDiscount(t *testing.T) {
	tests := []struct {
		name    string
		cents   int
		percent int
		want    int
	}{
		{name: "25 percent off", cents: 2000, percent: 25, want: 1500},
		{name: "zero percent keeps original", cents: 1999, percent: 0, want: 1999},
		{name: "negative percent keeps original", cents: 1200, percent: -10, want: 1200},
		{name: "full discount returns zero", cents: 500, percent: 100, want: 0},
		{name: "over 100 percent returns zero", cents: 500, percent: 150, want: 0},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := pricing.ApplyDiscount(tc.cents, tc.percent); got != tc.want {
				t.Errorf("ApplyDiscount(%d, %d) = %d, want %d", tc.cents, tc.percent, got, tc.want)
			}
		})
	}
}

func TestCheckoutTotal(t *testing.T) {
	tests := []struct {
		name    string
		cents   int
		percent int
		want    string
	}{
		{name: "standard discount", cents: 2000, percent: 25, want: "$15.00"},
		{name: "no discount", cents: 1999, percent: 0, want: "$19.99"},
		{name: "half off small amount", cents: 50, percent: 50, want: "$0.25"},
		{name: "free item", cents: 999, percent: 100, want: "$0.00"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := checkoutTotal(tc.cents, tc.percent); got != tc.want {
				t.Errorf("checkoutTotal(%d, %d) = %q, want %q", tc.cents, tc.percent, got, tc.want)
			}
		})
	}
}
