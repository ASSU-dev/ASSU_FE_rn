import {
	getInitialNotification,
	getMessaging,
	onNotificationOpenedApp,
	type RemoteMessage,
} from "@react-native-firebase/messaging";
import {
	addNotificationResponseReceivedListener,
	clearLastNotificationResponse,
	DEFAULT_ACTION_IDENTIFIER,
	getLastNotificationResponse,
	type NotificationResponse,
} from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useRef } from "react";

import { type UserRole, useAuthStore } from "@/shared/lib/auth/authStore";

import { resolveNotificationRoute } from "../lib/resolveNotificationRoute";

type NotificationData = Record<string, unknown>;

// 종료 상태에서 탭해 앱을 연 알림은 앱 프로세스당 1회만 처리 (재로그인 시 재이동 방지)
let hasHandledInitialNotification = false;

function getResponseData(response: NotificationResponse): NotificationData {
	const { content, trigger } = response.notification.request;
	// iOS 원격 알림은 data 키가 userInfo 최상위(trigger.payload)에 들어옴
	const payload =
		trigger && "type" in trigger && trigger.type === "push"
			? trigger.payload
			: undefined;
	return { ...payload, ...content.data };
}

function getOpenKey(data: NotificationData, fallback: string | undefined) {
	const { notificationId } = data;
	return typeof notificationId === "string" && notificationId
		? notificationId
		: fallback;
}

// 알림 탭 → data.deeplink(없으면 type·refId)로 화면 이동
// - OS가 띄운 알림(백그라운드·종료): RNFB onNotificationOpenedApp / getInitialNotification
// - 앱이 띄운 포그라운드 알림, iOS 원격 알림: expo-notifications 응답 리스너
// enabled는 RootLayout의 첫 화면 replace가 끝난 뒤 true가 되어야 함 (이동이 덮어써지지 않도록)
export function useNotificationOpen(enabled: boolean) {
	const role = useAuthStore((state) => state.role);
	const lastOpenKeyRef = useRef<string | undefined>(undefined);

	useEffect(() => {
		if (!enabled || !role) return;
		const currentRole: UserRole = role;

		function open(data: NotificationData, key: string | undefined) {
			// iOS에서는 같은 탭이 RNFB와 expo-notifications 양쪽으로 전달될 수 있음
			if (key && lastOpenKeyRef.current === key) return;
			lastOpenKeyRef.current = key;
			router.push(resolveNotificationRoute(data, currentRole));
		}

		function openRemoteMessage(message: RemoteMessage) {
			const data: NotificationData = message.data ?? {};
			open(data, getOpenKey(data, message.messageId));
		}

		function openResponse(response: NotificationResponse) {
			if (response.actionIdentifier !== DEFAULT_ACTION_IDENTIFIER) return;
			const data = getResponseData(response);
			open(data, getOpenKey(data, response.notification.request.identifier));
		}

		const messaging = getMessaging();

		if (!hasHandledInitialNotification) {
			hasHandledInitialNotification = true;

			getInitialNotification(messaging)
				.then((message) => {
					if (message) openRemoteMessage(message);
				})
				.catch((error: unknown) => {
					console.warn("[FCM] 초기 알림 조회 실패:", error);
				});

			const lastResponse = getLastNotificationResponse();
			if (lastResponse) {
				openResponse(lastResponse);
				clearLastNotificationResponse();
			}
		}

		const unsubscribeOpened = onNotificationOpenedApp(
			messaging,
			openRemoteMessage,
		);
		const responseSubscription =
			addNotificationResponseReceivedListener(openResponse);

		return () => {
			unsubscribeOpened();
			responseSubscription.remove();
		};
	}, [enabled, role]);
}
