import { useCallback, useEffect, useRef, useState } from "react";

import {
	logStoreSearchCompleted,
	type StoreSearchSource,
} from "@/entities/store";

interface UseSearchCompletedTrackingParams {
	/** 학생 검색만 수집한다 */
	enabled: boolean;
	/** 현재 조회 중인 검색어 (디바운스·trim 적용) */
	currentQuery: string;
	resultCount: number;
	isLoading: boolean;
	isError: boolean;
}

/**
 * 사용자가 검색을 확정한 시점(키보드 검색·결과 탭·최근 검색어 탭)에만
 * student_store_search_completed를 기록한다.
 * - 입력 중 자동 조회는 기록하지 않는다 ("역", "역전" 같은 중간 입력 제외)
 * - 결과가 도착한 뒤 기록하고, 같은 검색어는 화면당 1회만 기록한다
 */
export function useSearchCompletedTracking({
	enabled,
	currentQuery,
	resultCount,
	isLoading,
	isError,
}: UseSearchCompletedTrackingParams) {
	const pendingRef = useRef<{
		query: string;
		source: StoreSearchSource;
	} | null>(null);
	const loggedQueriesRef = useRef(new Set<string>());
	const [pendingVersion, setPendingVersion] = useState(0);

	const confirmSearch = useCallback(
		(query: string, source: StoreSearchSource) => {
			const normalized = query.trim();
			if (!enabled || !normalized) return;
			if (loggedQueriesRef.current.has(normalized)) return;
			pendingRef.current = { query: normalized, source };
			setPendingVersion((version) => version + 1);
		},
		[enabled],
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: pendingVersion은 확정 직후 재검사를 위한 트리거
	useEffect(() => {
		const pending = pendingRef.current;
		if (!pending || pending.query !== currentQuery || isLoading) return;

		pendingRef.current = null;
		// 조회 실패는 "결과 없음"과 구분되지 않으므로 기록하지 않는다
		if (isError || loggedQueriesRef.current.has(pending.query)) return;

		loggedQueriesRef.current.add(pending.query);
		logStoreSearchCompleted({ resultCount, source: pending.source });
	}, [currentQuery, isLoading, isError, resultCount, pendingVersion]);

	return { confirmSearch };
}
