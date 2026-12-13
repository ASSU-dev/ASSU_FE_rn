import type { RemoteMessage } from "@react-native-firebase/messaging";
import {
	type Notification,
	scheduleNotificationAsync,
	setNotificationHandler,
} from "expo-notifications";
import { Platform } from "react-native";

import {
	NOTIFICATION_CHANNEL,
	type NotificationChannelId,
} from "./notificationChannels";

const CHANNEL_IDS: readonly string[] = Object.values(NOTIFICATION_CHANNEL);

function isChannelId(
	value: string | undefined,
): value is NotificationChannelId {
	return value !== undefined && CHANNEL_IDS.includes(value);
}

function toText(value: string | object | undefined): string | undefined {
	return typeof value === "string" && value ? value : undefined;
}

// iOS 마케팅(BACKOFFICE) 알림은 서버가 interruption-level passive로 보냄.
// 포그라운드에서도 배너·소리 없이 알림 센터에만 남김.
function isPassive(notification: Notification): boolean {
	const { content } = notification.request;
	return (
		"interruptionLevel" in content && content.interruptionLevel === "passive"
	);
}

// 포그라운드 알림 표시 방식 설정. 앱 시작 시 1회 호출.
// - iOS: 원격 알림을 OS가 받은 뒤 여기서 배너 표시 여부를 결정
// - Android: displayForegroundMessage가 띄운 로컬 알림에 적용 (팝업·소리는 채널 중요도가 결정)
export function configureForegroundPresentation(): void {
	setNotificationHandler({
		handleNotification: async (notification) => {
			const shouldAlert = Platform.OS === "android" || !isPassive(notification);
			return {
				shouldShowBanner: shouldAlert,
				shouldShowList: true,
				shouldPlaySound: shouldAlert,
				shouldSetBadge: false,
			};
		},
	});
}

// Android 포그라운드에서는 OS가 알림을 표시하지 않으므로 같은 채널로 로컬 알림을 띄움.
// iOS는 configureForegroundPresentation이 원격 알림을 그대로 표시하므로 여기서 띄우지 않음 (중복 방지).
export async function displayForegroundMessage(
	remoteMessage: RemoteMessage,
): Promise<void> {
	if (Platform.OS !== "android") return;

	const title =
		remoteMessage.notification?.title ?? toText(remoteMessage.data?.title);
	const body =
		remoteMessage.notification?.body ?? toText(remoteMessage.data?.body);
	if (!title && !body) return;

	const channelId = remoteMessage.notification?.android?.channelId;

	await scheduleNotificationAsync({
		content: {
			title: title ?? null,
			body: body ?? null,
			data: remoteMessage.data ?? {},
		},
		trigger: {
			channelId: isChannelId(channelId)
				? channelId
				: NOTIFICATION_CHANNEL.default,
		},
	});
}
