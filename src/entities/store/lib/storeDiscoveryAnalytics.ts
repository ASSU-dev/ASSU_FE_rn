import { logEvent } from "@/shared/lib/analytics/analytics";
import type { StoreCategory } from "../model/types";

/** 카테고리를 선택한 화면 */
export type StoreCategoryEntryPoint = "map" | "home" | "store_list";

/** 검색어를 입력한 방식 — 직접 입력 / 최근 검색어 선택 */
export type StoreSearchSource = "typed" | "recent";

/**
 * 위치 권한 시스템 팝업에 대한 사용자 응답.
 * 이미 허용·거절된 상태로 진입한 경우는 기록하지 않는다 (허용/거절 비율 왜곡 방지).
 */
export function logLocationPermissionResult({
	granted,
	canAskAgain,
}: {
	granted: boolean;
	canAskAgain: boolean;
}) {
	logEvent("location_permission_result", {
		permission_result: granted ? "granted" : "denied",
		permission_can_ask_again: canAskAgain ? "true" : "false",
	});
}

/** 카테고리 선택 — 해제는 기록하지 않는다 */
export function logStoreCategorySelected(
	category: StoreCategory,
	entryPoint: StoreCategoryEntryPoint,
) {
	logEvent("store_category_selected", {
		store_category: category,
		entry_point: entryPoint,
	});
}

/**
 * 학생 매장 검색 결과 확인 — 검색어 원문은 개인정보 기준에 따라 전송하지 않는다.
 * search_has_result로 "검색 결과가 없는 비율"을 본다.
 */
export function logStoreSearchCompleted({
	resultCount,
	source,
}: {
	resultCount: number;
	source: StoreSearchSource;
}) {
	logEvent("student_store_search_completed", {
		search_result_count: resultCount,
		search_has_result: resultCount > 0 ? "true" : "false",
		search_source: source,
	});
}
