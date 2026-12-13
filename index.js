import {
	getMessaging,
	setBackgroundMessageHandler,
} from "@react-native-firebase/messaging";

// 백그라운드·종료 상태 알림은 FCM notification 필드로 OS가 직접 표시함.
// 여기서 로컬 알림을 띄우면 Android에서 중복 표시되므로 표시 로직을 넣지 말 것.
setBackgroundMessageHandler(getMessaging(), async (remoteMessage) => {
	console.log(
		"[FCM] 백그라운드 메시지 수신:",
		JSON.stringify(remoteMessage, null, 2),
	);
});

import "expo-router/entry";
