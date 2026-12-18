package main

import "testing"

func TestEmailSetMessage(t *testing.T) {
	e := email{
		message:     "draft body",
		fromAddress: "alice@example.com",
		toAddress:   "bob@example.com",
	}

	e.setMessage("final body")
	if e.message != "final body" {
		t.Errorf("message = %q, want %q", e.message, "final body")
	}
	if e.fromAddress != "alice@example.com" || e.toAddress != "bob@example.com" {
		t.Errorf("addresses were modified: %+v", e)
	}

	e.setMessage("")
	if e.message != "" {
		t.Errorf("message = %q, want empty string", e.message)
	}
}
