import { getMessaging, onTokenRefresh } from "@react-native-firebase/messaging";
import { isAxiosError } from "axios";
import { useEffect } from "react";

import {
	type FcmRegistration,
	getFcmRegistration,
	setDeviceTokenId,
	setFcmRegistration,
} from "@/shared/api/token-storage";
import { ENV } from "@/shared/config/env";
import { useAuthStore } from "@/shared/lib/auth/authStore";
import {
	getFcmToken,
	requestNotificationPermission,
} from "@/shared/lib/fcm/fcmService";

import { useRegisterDeviceMutation } from "../api/useRegisterDeviceMutation";

// 서버에서 토큰이 사라졌을 때(DB 초기화 등) 앱이 감지할 수 없으므로 주기적으로 재등록
const REGISTRATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

type RegistrationTarget = Omit<FcmRegistration, "registeredAt">;

function needsRegistration(
	cached: FcmRegistration | null,
	target: RegistrationTarget,
): boolean {
	if (!cached) return true;
	return (
		cached.token !== target.token ||
		cached.memberId !== target.memberId ||
		cached.apiBaseUrl !== target.apiBaseUrl ||
		Date.now() - cached.registeredAt > REGISTRATION_TTL_MS
	);
}

// BE는 이미 등록된 토큰에 409를 반환함 → 등록된 것으로 간주.
// BE가 upsert(200 + tokenId)로 바뀌면 이 분기는 제거.
function isAlreadyRegistered(error: unknown): boolean {
	return isAxiosError(error) && error.response?.status === 409;
}

// FCM 초기화 훅
// 토큰·회원·API 서버가 바뀌었거나 마지막 등록 후 7일이 지나면 서버에 재등록
export function useInitFcm() {
	const role = useAuthStore((state) => state.role);
	const memberId = useAuthStore((state) => state.memberId);
	const { mutateAsync: registerToken } = useRegisterDeviceMutation();

	useEffect(() => {
		if (!role) return;
		let cancelled = false;

		async function register(token: string) {
			const target: RegistrationTarget = {
				token,
				memberId,
				apiBaseUrl: ENV.API_BASE_URL,
			};
			if (!needsRegistration(await getFcmRegistration(), target)) return;
			if (cancelled) return;

			try {
				const { result: tokenId } = await registerToken({ token });
				if (typeof tokenId === "number") await setDeviceTokenId(tokenId);
			} catch (error) {
				if (!isAlreadyRegistered(error)) {
					console.warn("[FCM] 토큰 등록 실패:", error);
					return;
				}
			}

			if (cancelled) return;
			await setFcmRegistration({ ...target, registeredAt: Date.now() });
		}

		async function init() {
			const granted = await requestNotificationPermission();
			if (!granted) {
				console.warn("[FCM] 알림 권한 거부 ❌");
				return;
			}

			const token = await getFcmToken();
			if (!token) return;
			console.log("[FCM] device token:", token);

			await register(token);
		}

		init();
		const unsubscribe = onTokenRefresh(getMessaging(), (token) => {
			console.log("[FCM] device token refreshed:", token);
			register(token);
		});

		return () => {
			cancelled = true;
			unsubscribe();
		};
	}, [role, memberId, registerToken]);
}
