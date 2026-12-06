import {
	type FirebaseMessagingTypes,
	getInitialNotification,
	getMessaging,
	onNotificationOpenedApp,
} from "@react-native-firebase/messaging";
import { router } from "expo-router";
import { useEffect } from "react";

import { useAuthStore } from "@/shared/lib/auth/authStore";

function openRecommendedStore(
	message: FirebaseMessagingTypes.RemoteMessage | null,
) {
	if (message?.data?.type !== "RECOMMENDATION") return;

	const storeId = Number(message.data.refId);
	if (!Number.isSafeInteger(storeId) || storeId <= 0) return;

	router.push({
		pathname: "/(protected)/student/store/[storeId]/detail",
		params: { storeId: String(storeId), fromDeepLink: "true" },
	});
}

// 추천 알림 푸시를 눌러 앱에 들어오면 추천 가게 상세로 이동한다
export function useNotificationOpen() {
	const role = useAuthStore((state) => state.role);

	useEffect(() => {
		if (role !== "STUDENT") return;

		const messaging = getMessaging();
		// 앱이 꺼진 상태에서 푸시로 실행된 경우
		getInitialNotification(messaging).then(openRecommendedStore);
		// 앱이 백그라운드에 있다가 푸시로 돌아온 경우
		return onNotificationOpenedApp(messaging, openRecommendedStore);
	}, [role]);
}
