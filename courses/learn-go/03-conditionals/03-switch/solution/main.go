package main

func planPrice(plan string) int {
	switch plan {
	case "basic":
		return 10
	case "pro":
		return 30
	case "enterprise":
		return 100
	default:
		return 0
	}
}
