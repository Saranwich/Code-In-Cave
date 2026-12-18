package main

func validateEmail(email string, maxLen int) string {
	if length := len(email); length == 0 {
		return "invalid: empty"
	} else if length > maxLen {
		return "invalid: too long"
	} else {
		return "valid"
	}
}
