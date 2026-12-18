package main

import "testing"

func TestDeleteIfNecessary(t *testing.T) {
	t.Run("deletes scheduled user", func(t *testing.T) {
		users := map[string]user{
			"alice": {name: "alice", number: 101, scheduledForDeletion: true},
			"bob":   {name: "bob", number: 102, scheduledForDeletion: false},
		}

		deleted, err := deleteIfNecessary(users, "alice")
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if !deleted {
			t.Errorf("deleted = false, want true")
		}
		if _, exists := users["alice"]; exists {
			t.Errorf("expected alice to be removed from map")
		}
	})

	t.Run("keeps non-scheduled user", func(t *testing.T) {
		users := map[string]user{
			"bob": {name: "bob", number: 102, scheduledForDeletion: false},
		}

		deleted, err := deleteIfNecessary(users, "bob")
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if deleted {
			t.Errorf("deleted = true, want false")
		}
		if _, exists := users["bob"]; !exists {
			t.Errorf("expected bob to remain in map")
		}
	})

	t.Run("missing user returns error", func(t *testing.T) {
		users := map[string]user{
			"bob": {name: "bob", number: 102, scheduledForDeletion: false},
		}

		deleted, err := deleteIfNecessary(users, "ghost")
		if err == nil {
			t.Fatalf("expected error for missing user, got nil")
		}
		if deleted {
			t.Errorf("deleted = true, want false")
		}
	})
}
