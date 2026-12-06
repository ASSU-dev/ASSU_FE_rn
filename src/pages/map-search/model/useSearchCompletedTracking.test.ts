import { act, renderHook } from "@testing-library/react-native";

import { logStoreSearchCompleted } from "@/entities/store";
import { useSearchCompletedTracking } from "./useSearchCompletedTracking";

jest.mock("@/entities/store", () => ({
	logStoreSearchCompleted: jest.fn(),
}));

interface Props {
	enabled: boolean;
	currentQuery: string;
	resultCount: number;
	isLoading: boolean;
	isError: boolean;
}

const LOADED: Props = {
	enabled: true,
	currentQuery: "역전",
	resultCount: 2,
	isLoading: false,
	isError: false,
};

async function renderTracking(initialProps: Props) {
	return renderHook((props: Props) => useSearchCompletedTracking(props), {
		initialProps,
	});
}

describe("useSearchCompletedTracking 검색 확정 시점 기록", () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it("검색을 확정하지 않으면 결과가 와도 기록하지 않는다 (입력 중 자동 조회 제외)", async () => {
		await renderTracking(LOADED);

		expect(logStoreSearchCompleted).not.toHaveBeenCalled();
	});

	it("결과가 이미 도착한 검색어를 확정하면 결과 개수와 입력 방식을 기록한다", async () => {
		const { result } = await renderTracking(LOADED);

		await act(async () => {
			result.current.confirmSearch("역전", "typed");
		});

		expect(logStoreSearchCompleted).toHaveBeenCalledWith({
			resultCount: 2,
			source: "typed",
		});
	});

	it("결과가 오기 전에 확정하면 조회가 끝난 뒤 한 번 기록한다", async () => {
		const { result, rerender } = await renderTracking({
			...LOADED,
			currentQuery: "역",
		});

		await act(async () => {
			result.current.confirmSearch("역전", "recent");
		});
		expect(logStoreSearchCompleted).not.toHaveBeenCalled();

		await rerender({ ...LOADED, currentQuery: "역전", isLoading: true });
		expect(logStoreSearchCompleted).not.toHaveBeenCalled();

		await rerender({ ...LOADED, currentQuery: "역전", resultCount: 0 });
		expect(logStoreSearchCompleted).toHaveBeenCalledTimes(1);
		expect(logStoreSearchCompleted).toHaveBeenCalledWith({
			resultCount: 0,
			source: "recent",
		});
	});

	it("같은 검색어를 여러 번 확정해도 한 번만 기록한다", async () => {
		const { result } = await renderTracking(LOADED);

		await act(async () => {
			result.current.confirmSearch("역전", "typed");
		});
		await act(async () => {
			result.current.confirmSearch(" 역전 ", "typed");
		});

		expect(logStoreSearchCompleted).toHaveBeenCalledTimes(1);
	});

	it("조회에 실패하면 결과 없음으로 기록하지 않는다", async () => {
		const { result } = await renderTracking({
			...LOADED,
			resultCount: 0,
			isError: true,
		});

		await act(async () => {
			result.current.confirmSearch("역전", "typed");
		});

		expect(logStoreSearchCompleted).not.toHaveBeenCalled();
	});

	it("학생이 아니면(enabled=false) 기록하지 않는다", async () => {
		const { result } = await renderTracking({ ...LOADED, enabled: false });

		await act(async () => {
			result.current.confirmSearch("역전", "typed");
		});

		expect(logStoreSearchCompleted).not.toHaveBeenCalled();
	});
});
