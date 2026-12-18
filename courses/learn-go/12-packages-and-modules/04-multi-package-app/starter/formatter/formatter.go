package formatter

import "fmt"

// FormatCents formats an integer cent amount as a USD price string.
func FormatCents(cents int) string {
	if cents < 0 {
		cents = 0
	}
	dollars := cents / 100
	rem := cents % 100
	return fmt.Sprintf("$%d.%02d", dollars, rem)
}
