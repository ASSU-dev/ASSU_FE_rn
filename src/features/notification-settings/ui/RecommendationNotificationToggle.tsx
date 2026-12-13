import { useQueryClient } from "@tanstack/react-query";
import { Text, View } from "react-native";

import { Toggle } from "@/shared/ui/toggle";

import { useGetSettingsQuery } from "../api/useGetSettingsQuery";
import { useToggleRecommendationMutation } from "../api/useToggleRecommendationMutation";

export function RecommendationNotificationToggle() {
	const queryClient = useQueryClient();
	const { data } = useGetSettingsQuery();
	const { mutate: toggle, isPending } = useToggleRecommendationMutation();

	// 서버 기본값이 켜짐이라 설정을 받기 전에도 켜짐으로 보여 준다
	const isEnabled = data?.result?.settings?.RECOMMENDATION ?? true;

	const handleToggle = () => {
		if (isPending) return;
		toggle(undefined, {
			onSuccess: (response) =>
				queryClient.setQueryData(["notiSettings"], response),
		});
	};

	return (
		<View className="px-screen-m">
			<View className="flex-row items-center justify-between px-2.5 py-4">
				<View className="flex-1 gap-1 pr-gutter">
					<Text className="text-[15px] text-content-primary">
						맞춤 제휴 추천 알림
					</Text>
					<Text className="text-sm text-content-secondary">
						식사 시간이나 시험 기간 등에 내가 이용할 수 있는 제휴 가게를
						추천해 드려요. 마케팅 정보 수신에 동의한 경우에만 발송됩니다.
					</Text>
				</View>
				<Toggle
					value={isEnabled}
					onValueChange={handleToggle}
					width={40}
					height={25}
				/>
			</View>
		</View>
	);
}
