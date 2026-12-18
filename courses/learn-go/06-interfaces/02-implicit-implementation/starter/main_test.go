package main

import "testing"

func TestEmployeeImplicitImplementation(t *testing.T) {
	tests := []struct {
		name       string
		emp        employee
		wantName   string
		wantSalary int
	}{
		{
			name:       "contractor",
			emp:        contractor{name: "Sam", hourlyPay: 75, hoursPerYear: 1800},
			wantName:   "Sam",
			wantSalary: 135000,
		},
		{
			name:       "full-time employee",
			emp:        fullTime{name: "Priya", salary: 120000},
			wantName:   "Priya",
			wantSalary: 120000,
		},
		{
			name:       "part-time contractor",
			emp:        contractor{name: "Alex", hourlyPay: 50, hoursPerYear: 600},
			wantName:   "Alex",
			wantSalary: 30000,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := tc.emp.getName(); got != tc.wantName {
				t.Errorf("getName(): got %q, want %q", got, tc.wantName)
			}
			if got := tc.emp.getSalary(); got != tc.wantSalary {
				t.Errorf("getSalary(): got %d, want %d", got, tc.wantSalary)
			}
		})
	}
}
