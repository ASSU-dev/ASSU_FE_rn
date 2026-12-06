import { logEvent } from "@/shared/lib/analytics/analytics";
import {
	logLocationPermissionResult,
	logStoreCategorySelected,
	logStoreSearchCompleted,
} from "./storeDiscoveryAnalytics";

jest.mock("@/shared/lib/analytics/analytics", () => ({
	logEvent: jest.fn(),
}));

describe("매장 발견 GA 이벤트 파라미터", () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it.each([
		{
			granted: true,
			canAskAgain: true,
			expected: {
				permission_result: "granted",
				permission_can_ask_again: "true",
			},
		},
		{
			granted: false,
			canAskAgain: false,
			expected: {
				permission_result: "denied",
				permission_can_ask_again: "false",
			},
		},
	])("위치 권한 응답을 허용/거절 범주로 기록한다 ($expected.permission_result)", ({
		granted,
		canAskAgain,
		expected,
	}) => {
		logLocationPermissionResult({ granted, canAskAgain });

		expect(logEvent).toHaveBeenCalledWith(
			"location_permission_result",
			expected,
		);
	});

	it("카테고리 선택은 카테고리 값과 선택한 화면을 함께 기록한다", () => {
		logStoreCategorySelected("CAFE", "map");

		expect(logEvent).toHaveBeenCalledWith("store_category_selected", {
			store_category: "CAFE",
			entry_point: "map",
		});
	});

	it.each([
		{ resultCount: 3, hasResult: "true" },
		{ resultCount: 0, hasResult: "false" },
	])("검색 결과 $resultCount건이면 search_has_result를 $hasResult로 기록한다", ({
		resultCount,
		hasResult,
	}) => {
		logStoreSearchCompleted({ resultCount, source: "typed" });

		expect(logEvent).toHaveBeenCalledWith("student_store_search_completed", {
			search_result_count: resultCount,
			search_has_result: hasResult,
			search_source: "typed",
		});
	});

	it("검색 이벤트에는 검색어 원문을 담지 않는다", () => {
		logStoreSearchCompleted({ resultCount: 1, source: "recent" });

		const params = jest.mocked(logEvent).mock.calls[0][1] ?? {};
		expect(Object.keys(params)).toEqual([
			"search_result_count",
			"search_has_result",
			"search_source",
		]);
	});
});
