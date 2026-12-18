package main

import (
	"errors"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func TestWithdrawUnlocksAfterInsufficientFunds(t *testing.T) {
	acct := &bankAccount{balance: 100}

	if err := acct.withdraw(150); !errors.Is(err, errInsufficientFunds) {
		t.Fatalf("withdraw(150) err = %v, want %v", err, errInsufficientFunds)
	}

	done := make(chan int, 1)
	go func() {
		if err := acct.withdraw(40); err != nil {
			t.Errorf("withdraw(40) unexpected err: %v", err)
		}
		done <- acct.getBalance()
	}()

	select {
	case bal := <-done:
		if bal != 60 {
			t.Fatalf("balance = %d, want 60", bal)
		}
	case <-time.After(200 * time.Millisecond):
		t.Fatal("deadlock detected: mutex was not unlocked after insufficient-funds error")
	}
}

func TestWithdrawUnlocksAfterInvalidAmount(t *testing.T) {
	acct := &bankAccount{balance: 50}

	if err := acct.withdraw(-5); err == nil {
		t.Fatal("expected error for non-positive amount")
	}

	done := make(chan int, 1)
	go func() {
		done <- acct.getBalance()
	}()

	select {
	case bal := <-done:
		if bal != 50 {
			t.Fatalf("balance = %d, want 50", bal)
		}
	case <-time.After(200 * time.Millisecond):
		t.Fatal("deadlock detected: mutex was not unlocked after invalid-amount error")
	}
}

func TestWithdrawConcurrent(t *testing.T) {
	acct := &bankAccount{balance: 150}
	var succeeded atomic.Int32
	var failed atomic.Int32

	done := make(chan struct{})
	go func() {
		var wg sync.WaitGroup
		for i := 0; i < 20; i++ {
			wg.Add(1)
			go func() {
				defer wg.Done()
				err := acct.withdraw(10)
				if err == nil {
					succeeded.Add(1)
				} else if errors.Is(err, errInsufficientFunds) {
					failed.Add(1)
				}
			}()
		}
		wg.Wait()
		close(done)
	}()

	select {
	case <-done:
	case <-time.After(500 * time.Millisecond):
		t.Fatal("deadlock detected during concurrent withdrawals")
	}

	if succeeded.Load() != 15 || failed.Load() != 5 || acct.getBalance() != 0 {
		t.Fatalf("got succeeded=%d failed=%d balance=%d, want 15, 5, 0",
			succeeded.Load(), failed.Load(), acct.getBalance())
	}
}
