package main

type EmailStatus string

const (
	StatusPending EmailStatus = ""
	StatusSent    EmailStatus = ""
	StatusFailed  EmailStatus = ""
)

func canRetry(s EmailStatus) bool {
	// TODO: return true only when s is StatusFailed
	return false
}
