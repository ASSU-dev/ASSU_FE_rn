import type { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform } from "react-native";
import { formatDate } from "@/shared/utils";

type DateField = "startDate" | "endDate";

/**
 * 선택한 날짜를 기기 로컬 기준 `YYYY-MM-DD`로 변환한다.
 * toISOString()은 UTC 기준이라 KST 00:00~08:59에 고르면 전날로 밀린다.
 */
export function toLocalDateString(date: Date): string {
	return formatDate(date, { separator: "-" });
}

/**
 * `YYYY-MM-DD`를 로컬 자정 Date로 변환한다.
 * new Date("YYYY-MM-DD")는 UTC 자정으로 해석되므로 쓰지 않는다.
 */
export function parseLocalDateString(value: string): Date {
	const [year, month, day] = value.split("-").map(Number);
	return new Date(year, month - 1, day);
}

export function useDatePicker(
	onSelect: (field: DateField, date: string) => void,
) {
	const [dateField, setDateField] = useState<DateField | null>(null);
	const [tempDate, setTempDate] = useState(new Date());

	const open = (field: DateField, current: string | null) => {
		setTempDate(current ? parseLocalDateString(current) : new Date());
		setDateField(field);
	};

	const onChange = (event: DateTimePickerEvent, selected?: Date) => {
		if (Platform.OS === "android") {
			setDateField(null);
			if (event.type === "set" && selected && dateField) {
				onSelect(dateField, toLocalDateString(selected));
			}
		} else {
			if (selected) setTempDate(selected);
		}
	};

	const confirm = () => {
		if (dateField) onSelect(dateField, toLocalDateString(tempDate));
		setDateField(null);
	};

	const dismiss = () => setDateField(null);

	return { dateField, tempDate, open, onChange, confirm, dismiss };
}
