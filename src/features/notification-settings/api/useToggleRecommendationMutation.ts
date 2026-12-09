import { useMutation } from "@tanstack/react-query";
import {
	apiInstance,
	type BaseResponseNotificationSettingsResponseDTO,
} from "@/shared/api";

// 생성된 toggle API의 type 유니온에 RECOMMENDATION이 아직 없어 직접 호출한다. openapi 재생성 후 useToggleMutation으로 합친다
async function toggleRecommendation() {
	const { data } =
		await apiInstance.put<BaseResponseNotificationSettingsResponseDTO>(
			"/notifications/RECOMMENDATION",
		);
	return data;
}

export function useToggleRecommendationMutation() {
	return useMutation({ mutationFn: toggleRecommendation });
}
