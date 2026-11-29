import { parseLocalDateString, toLocalDateString } from "./useDatePicker";

describe("toLocalDateString", () => {
	it.each([
		[0, 0],
		[0, 30],
		[8, 59],
		[9, 0],
		[23, 59],
	])("로컬 %i시 %i분에 고른 날짜를 그날로 변환한다", (hour, minute) => {
		const selected = new Date(2026, 11, 1, hour, minute);

		expect(toLocalDateString(selected)).toBe("2026-12-01");
	});

	it("월·일을 두 자리로 채운다", () => {
		expect(toLocalDateString(new Date(2026, 0, 5))).toBe("2026-01-05");
	});
});

describe("parseLocalDateString", () => {
	it("YYYY-MM-DD를 로컬 자정으로 해석한다", () => {
		const date = parseLocalDateString("2026-12-01");

		expect(date.getFullYear()).toBe(2026);
		expect(date.getMonth()).toBe(11);
		expect(date.getDate()).toBe(1);
		expect(date.getHours()).toBe(0);
	});

	it("다시 문자열로 바꾸면 같은 날짜가 된다", () => {
		expect(toLocalDateString(parseLocalDateString("2026-02-28"))).toBe(
			"2026-02-28",
		);
	});
});
