package pricing

func ApplyDiscount(cents int, percent int) int {
	if percent <= 0 {
		return cents
	}
	if percent >= 100 {
		return 0
	}
	return cents - (cents*percent)/100
}
