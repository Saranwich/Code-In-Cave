package main

import "testing"

func TestProcessNotification(t *testing.T) {
	tests := []struct {
		name           string
		notif          notification
		wantID         string
		wantImportance int
	}{
		{
			name: "urgent direct message",
			notif: directMessage{
				senderUsername: "elena",
				messageContent: "server down",
				priorityLevel:  10,
				isUrgent:       true,
			},
			wantID:         "elena",
			wantImportance: 50,
		},
		{
			name: "normal direct message",
			notif: directMessage{
				senderUsername: "marco",
				messageContent: "lunch?",
				priorityLevel:  5,
				isUrgent:       false,
			},
			wantID:         "marco",
			wantImportance: 5,
		},
		{
			name: "group message",
			notif: groupMessage{
				groupName:      "backend-team",
				messageContent: "deploy at 4pm",
				priorityLevel:  20,
			},
			wantID:         "backend-team",
			wantImportance: 20,
		},
		{
			name: "system alert",
			notif: systemAlert{
				alertCode:      "ERR_DISK_FULL",
				messageContent: "volume /data at 99%",
			},
			wantID:         "ERR_DISK_FULL",
			wantImportance: 100,
		},
		{
			name:           "nil notification",
			notif:          nil,
			wantID:         "",
			wantImportance: 0,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			gotID, gotImp := processNotification(tc.notif)
			if gotID != tc.wantID || gotImp != tc.wantImportance {
				t.Errorf("processNotification: got (%q, %d), want (%q, %d)",
					gotID, gotImp, tc.wantID, tc.wantImportance)
			}
		})
	}
}
