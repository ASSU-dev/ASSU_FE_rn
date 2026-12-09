import {
	AndroidImportance,
	setNotificationChannelAsync,
} from "expo-notifications";
import { Platform } from "react-native";

// 채널 ID는 서버(FCM android.notification.channel_id)와 정확히 같아야 함.
// 채널 중요도는 생성 후 앱에서 바꿀 수 없으므로 변경이 필요하면 새 ID를 써야 함.
export const NOTIFICATION_CHANNEL = {
	chat: "chat",
	default: "default",
	marketing: "marketing",
} as const;

export type NotificationChannelId =
	(typeof NOTIFICATION_CHANNEL)[keyof typeof NOTIFICATION_CHANNEL];

export async function setupNotificationChannels(): Promise<void> {
	if (Platform.OS !== "android") return;

	await Promise.all([
		setNotificationChannelAsync(NOTIFICATION_CHANNEL.chat, {
			name: "채팅·주문 알림",
			description: "새 채팅과 주문 소식을 바로 알려드려요",
			importance: AndroidImportance.HIGH,
		}),
		setNotificationChannelAsync(NOTIFICATION_CHANNEL.default, {
			name: "일반 알림",
			description: "제휴·스탬프 등 서비스 소식",
			importance: AndroidImportance.DEFAULT,
		}),
		setNotificationChannelAsync(NOTIFICATION_CHANNEL.marketing, {
			name: "이벤트·공지 알림",
			description: "운영자가 보내는 공지와 이벤트 소식",
			importance: AndroidImportance.LOW,
		}),
	]);
}
