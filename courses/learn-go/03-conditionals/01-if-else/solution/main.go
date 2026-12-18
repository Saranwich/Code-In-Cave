package main

func checkMessageLength(msgLen, maxLen int) string {
	if msgLen <= 0 {
		return "empty"
	} else if msgLen <= maxLen {
		return "sent"
	} else {
		return "too long"
	}
}
