import type { Href } from "expo-router";

import type { UserRole } from "@/shared/lib/auth/authStore";

// 푸시 data.deeplink → 역할별 실제 화면 변환.
// 허용 경로는 BE와 합의한 deeplink 가이드와 1:1로 맞춰야 함.
// 빈 값·목록에 없는 값·형식 오류·해당 역할에 없는 화면은 모두 역할별 홈으로 보냄.
// deeplink로 화면이 정해지지 않으면 type 기준 규칙(추천 알림 등)을 확인함.

const HOME_ROUTE: Record<UserRole, Href> = {
	ADMIN: "/(protected)/admin/(tabs)/home",
	PARTNER: "/(protected)/partner/(tabs)/home",
	STUDENT: "/(protected)/student/(tabs)/home",
};

const POSITIVE_ID_PATTERN = /^[1-9]\d*$/;
const CHAT_ROOM_PATTERN = /^\/chat\/([1-9]\d*)$/;
const STORE_DETAIL_PATTERN = /^\/stores\/([1-9]\d*)$/;

function resolveStudentRoute(path: string): Href | null {
	const storeId = path.match(STORE_DETAIL_PATTERN)?.[1];
	if (storeId) {
		return {
			pathname: "/(protected)/student/store/[storeId]/detail",
			params: { storeId },
		};
	}
	return null;
}

function resolveAdminRoute(path: string): Href | null {
	if (path === "/notifications")
		return "/(protected)/admin/notification-center";
	if (path === "/chat") return "/(protected)/admin/(tabs)/chat";
	if (path === "/partnership/suggestions") {
		return "/(protected)/admin/partner-ship-suggestion-box";
	}

	const roomId = path.match(CHAT_ROOM_PATTERN)?.[1];
	if (roomId) {
		return {
			pathname: "/(protected)/admin/chat-room/[id]",
			params: { id: roomId },
		};
	}
	return null;
}

function resolvePartnerRoute(path: string): Href | null {
	if (path === "/notifications") {
		return "/(protected)/partner/notification-center";
	}
	if (path === "/chat") return "/(protected)/partner/(tabs)/chat";

	const roomId = path.match(CHAT_ROOM_PATTERN)?.[1];
	if (roomId) {
		return {
			pathname: "/(protected)/partner/chat-room/[id]",
			params: { id: roomId },
		};
	}
	return null;
}

const ROLE_RESOLVER: Record<UserRole, (path: string) => Href | null> = {
	ADMIN: resolveAdminRoute,
	PARTNER: resolvePartnerRoute,
	STUDENT: resolveStudentRoute,
};

// 맞춤 제휴 추천 알림(#318): deeplink 없이 refId(가게 ID)만 오는 경우 가게 상세로 이동
function resolveByType(
	data: Record<string, unknown>,
	role: UserRole,
): Href | null {
	const { type, refId } = data;
	if (
		role === "STUDENT" &&
		type === "RECOMMENDATION" &&
		typeof refId === "string" &&
		POSITIVE_ID_PATTERN.test(refId)
	) {
		return {
			pathname: "/(protected)/student/store/[storeId]/detail",
			params: { storeId: refId },
		};
	}
	return null;
}

export function resolveNotificationRoute(
	data: Record<string, unknown>,
	role: UserRole,
): Href {
	const { deeplink } = data;
	const path = typeof deeplink === "string" ? deeplink.trim() : "";
	const routeByDeeplink = path ? ROLE_RESOLVER[role](path) : null;

	return routeByDeeplink ?? resolveByType(data, role) ?? HOME_ROUTE[role];
}
