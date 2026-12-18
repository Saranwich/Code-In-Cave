package main

import (
	"math"
	"testing"
)

func TestUpdateBalance(t *testing.T) {
	tests := []struct {
		name        string
		initial     float64
		tx          transaction
		wantBalance float64
		wantErr     bool
	}{
		{
			name:        "deposit increases balance",
			initial:     100.0,
			tx:          transaction{customerID: 1, amount: 45.5, transactionType: transactionDeposit},
			wantBalance: 145.5,
			wantErr:     false,
		},
		{
			name:        "withdrawal decreases balance",
			initial:     100.0,
			tx:          transaction{customerID: 1, amount: 30.0, transactionType: transactionWithdrawal},
			wantBalance: 70.0,
			wantErr:     false,
		},
		{
			name:        "exact balance withdrawal succeeds",
			initial:     50.0,
			tx:          transaction{customerID: 1, amount: 50.0, transactionType: transactionWithdrawal},
			wantBalance: 0.0,
			wantErr:     false,
		},
		{
			name:        "insufficient funds leaves balance unchanged",
			initial:     25.0,
			tx:          transaction{customerID: 1, amount: 40.0, transactionType: transactionWithdrawal},
			wantBalance: 25.0,
			wantErr:     true,
		},
		{
			name:        "unknown transaction type leaves balance unchanged",
			initial:     80.0,
			tx:          transaction{customerID: 1, amount: 10.0, transactionType: "refund"},
			wantBalance: 80.0,
			wantErr:     true,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			c := customer{id: 1, balance: tc.initial}
			err := updateBalance(&c, tc.tx)
			if tc.wantErr && err == nil {
				t.Fatalf("expected error, got nil")
			}
			if !tc.wantErr && err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if math.Abs(c.balance-tc.wantBalance) > 1e-9 {
				t.Errorf("balance = %.2f, want %.2f", c.balance, tc.wantBalance)
			}
		})
	}
}
