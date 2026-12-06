import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Image, Pressable, Text, View } from "react-native";
import { useProfileImageQuery } from "@/entities/user/api/useProfileImageQuery";
import { useStudentProfileQuery } from "@/entities/user/api/useStudentProfileQuery";
import { useUserBasicInfo } from "@/entities/user/model/useUserBasicInfo";
import {
	buildGroupUsageParams,
	StampAlreadyAppliedDialog,
	usePartnershipAuthStore,
	usePartnershipUsageMutation,
} from "@/features/partnership-auth";
import {
	PartnershipGroupStatus,
	PartnershipTicket,
} from "@/shared/assets/icons";
import { trackEvent } from "@/shared/lib/analytics/trackEvent";
import { colorTokens } from "@/shared/styles/tokens";
import { MediumButton } from "@/shared/ui/buttons/SubmitButton";
import { PageLayout } from "@/shared/ui/layout";
import { InfiniteNoticeMarquee } from "./InfiniteNoticeMarquee";

const DEFAULT_PROFILE = require("@/shared/assets/images/default-profile.png");

const ENROLLMENT_STATUS_LABEL = {
	ENROLLED: "재학",
	LEAVE: "휴학",
	GRADUATED: "졸업",
} as const;

export function PartnershipVerificationPage() {
	const basicInfo = useUserBasicInfo();
	const profileImageQuery = useProfileImageQuery();
	const profileImageUrl = profileImageQuery.data?.url;
	const studentProfileQuery = useStudentProfileQuery();
	const studentProfile = studentProfileQuery.data;
	const store = usePartnershipAuthStore((state) => state.store);
	const benefit = usePartnershipAuthStore((state) => state.selectedBenefit);
	const groupSession = usePartnershipAuthStore((state) => state.groupSession);
	const analyticsContext = usePartnershipAuthStore(
		(state) => state.analyticsContext,
	);
	const recordUsage = usePartnershipUsageMutation();
	const [isStampNoticeOpen, setIsStampNoticeOpen] = useState(false);
	const studentDetails = [
		["학번", studentProfile?.studentNumber],
		["소속", studentProfile?.department ?? basicInfo?.department],
		["학과", studentProfile?.major ?? basicInfo?.major],
		[
			"과정/학기",
			studentProfile?.enrollmentStatus
				? ENROLLMENT_STATUS_LABEL[studentProfile.enrollmentStatus]
				: undefined,
		],
		["학년/학기", studentProfile?.yearSemester],
	] as const;

	const goToComplete = () => {
		if (!benefit) return;
		router.replace({
			pathname: "/(protected)/student/partnership-complete",
			params: { benefit: benefit.contents },
		});
	};

	const handleStampNoticeConfirm = () => {
		setIsStampNoticeOpen(false);
		goToComplete();
	};

	const handleComplete = async () => {
		if (!store || !benefit) return;

		try {
			const isGroupParticipant =
				benefit.type === "GROUP" && groupSession?.role === "PARTICIPANT";
			if (!isGroupParticipant) {
				const { stampApplied } = await recordUsage.mutateAsync({
					storeId: store.storeId,
					adminId: benefit.adminId,
					adminName: benefit.manager,
					placeName: store.storeName,
					partnershipContent: benefit.contents,
					contentId: benefit.id,
					userIds: benefit.type === "GROUP" ? groupSession?.userIds : undefined,
				});
				// 이용 완료는 사용 내역이 기록되는 개인 인증과 단체 대표자만 보낸다.
				trackEvent("partnership_usage_completed", {
					store_id: store.storeId,
					content_id: benefit.id,
					benefit_type: benefit.type === "GROUP" ? "group" : "individual",
					auth_method: analyticsContext?.authMethod ?? "direct",
					...(benefit.type === "GROUP" && groupSession
						? buildGroupUsageParams(
								groupSession.requiredPeople,
								groupSession.count,
							)
						: {}),
				});
				// 오늘 이미 스탬프 적립 — 제휴 이용은 정상 기록되므로 안내 후 완료 화면으로 이동
				if (stampApplied === false) {
					setIsStampNoticeOpen(true);
					return;
				}
			}
			goToComplete();
		} catch {
			trackEvent("partnership_auth_failed", {
				fail_stage: "usage_record",
				fail_reason: "request_failed",
				store_id: store.storeId,
				auth_method: analyticsContext?.authMethod,
			});
			Alert.alert("처리 실패", "제휴 사용내역을 기록하지 못했습니다.");
		}
	};

	return (
		<PageLayout withBottomInset contentContainerClassName="flex-1">
			<Pressable
				onPress={() => router.back()}
				hitSlop={8}
				className="ml-screen-m mt-[9px] size-6 items-center justify-center"
			>
				<Ionicons name="close" size={24} />
			</Pressable>

			<View className="mt-[9px]">
				<InfiniteNoticeMarquee />
			</View>

			<View
				className="mx-screen-m mt-[24px] min-h-[500px] rounded-[12px] border px-[17px] py-[16px]"
				style={{
					backgroundColor: colorTokens.neutralAlpha50,
					borderColor: colorTokens.contentSecondary,
				}}
			>
				<View className="flex-row gap-gutter">
					<View className="w-[120px] items-center gap-gutter">
						<View className="h-[160px] w-[120px] overflow-hidden rounded-[8px] bg-neutral">
							<Image
								source={
									profileImageUrl ? { uri: profileImageUrl } : DEFAULT_PROFILE
								}
								className="h-full w-full"
								resizeMode={profileImageUrl ? "cover" : "contain"}
							/>
						</View>
						<Text className="text-md font-bold text-content-primary">
							{studentProfile?.name ?? basicInfo?.name ?? "사용자"}
						</Text>
					</View>

					<View className="flex-1">
						{studentDetails.map(([label, value], index) => (
							<View
								key={label}
								className={`h-[37px] flex-row items-center justify-between px-[12px] ${
									index === 0 ? "" : "border-t"
								}`}
								style={
									index === 0
										? undefined
										: { borderColor: colorTokens.contentSecondaryAlpha20 }
								}
							>
								<Text className="text-[12px] font-medium text-content-primary">
									{label}
								</Text>
								<Text
									className="ml-[8px] flex-1 text-right text-[12px] font-semibold text-primary"
									numberOfLines={1}
								>
									{value ?? "-"}
								</Text>
							</View>
						))}
					</View>
				</View>

				<View className="mt-[20px] flex-row items-center gap-[4px]">
					<PartnershipTicket width={18} height={18} />
					<Text className="text-[12px] font-medium text-content-primary">
						제휴 혜택
					</Text>
				</View>

				<View className="mt-[6px] min-h-[84px] flex-row items-start rounded-[8px] border-2 border-primary bg-primary-tint px-[14px] py-[12px]">
					<View className="min-w-0 flex-1 gap-[2px] pr-[10px]">
						<Text className="text-sm font-medium text-content-primary">
							{benefit?.benefitCondition || "선택한 제휴 혜택"}
						</Text>
						<Text className="text-[20px] font-semibold text-primary">
							{benefit?.benefit || "개인 혜택"}
						</Text>
					</View>
					<Text className="max-w-[110px] shrink self-center rounded-[999px] bg-neutral px-gutter py-[6px] text-center text-[14px] font-semibold text-content-primary">
						{benefit?.manager ?? "학생회"}
					</Text>
				</View>

				<View className="mt-[16px] flex-row items-center gap-[2px]">
					<PartnershipGroupStatus width={20} height={11} />
					<Text className="text-[12px] font-medium text-content-primary">
						단체 인증 현황
					</Text>
				</View>

				<View className="mt-[6px] min-h-[109px] items-center justify-center rounded-[8px] bg-neutral py-gutter">
					{benefit?.type === "GROUP" && groupSession ? (
						<View className="items-center gap-gutter">
							<View className="flex-row items-center gap-[12px]">
								{Array.from(
									{ length: groupSession.requiredPeople },
									(_, index) => (
										<Ionicons
											key={`verified-participant-${index + 1}`}
											name="person"
											size={37}
											color={
												index < groupSession.count
													? colorTokens.primary
													: colorTokens.primaryOnDark
											}
											style={
												index < groupSession.count
													? undefined
													: { opacity: 0.5 }
											}
										/>
									),
								)}
							</View>
							<Text className="text-[12px] font-medium text-content-primary">
								{groupSession.requiredPeople - groupSession.count > 0
									? `총 ${groupSession.requiredPeople}명 중 ${
											groupSession.requiredPeople - groupSession.count
										}명 검증 필요`
									: `총 ${groupSession.requiredPeople}명 인증 완료`}
							</Text>
						</View>
					) : (
						<Text className="text-[12px] font-medium text-content-primary">
							단체 조건이 없는 제휴입니다
						</Text>
					)}
				</View>
			</View>

			<View className="mt-auto items-center px-screen-m pb-[4px]">
				<MediumButton
					disabled={!store || !benefit || recordUsage.isPending}
					onPress={handleComplete}
				>
					{recordUsage.isPending ? "처리 중" : "인증 완료"}
				</MediumButton>
			</View>
			<StampAlreadyAppliedDialog
				visible={isStampNoticeOpen}
				onConfirm={handleStampNoticeConfirm}
			/>
		</PageLayout>
	);
}
