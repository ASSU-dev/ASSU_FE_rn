import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { DefaultImageMagazine, SaleTag } from "@/shared/assets/icons";
import { MarqueeText } from "@/shared/ui/marquee-text";

interface CurationStoreCardProps {
	profileImageUrl?: string;
	discountContent?: string;
	storeName?: string;
	onPress?: () => void;
}

// 큐레이션 가게 카드 — 홈 화면 내 큐레이션 섹션에서 사용
export function CurationStoreCard({
	profileImageUrl,
	discountContent,
	storeName,
	onPress,
}: CurationStoreCardProps) {
	return (
		<Pressable onPress={onPress} className="gap-2">
			<View
				className="relative w-full overflow-hidden rounded-lg bg-neutral"
				style={{ aspectRatio: 5 / 3 }}
			>
				{profileImageUrl ? (
					<Image
						source={{ uri: profileImageUrl }}
						style={StyleSheet.absoluteFill}
						contentFit="cover"
						cachePolicy="memory-disk"
						recyclingKey={profileImageUrl}
					/>
				) : (
					<View className="flex-1 items-center justify-center">
						<DefaultImageMagazine width={150} height={150} />
					</View>
				)}
				{discountContent && (
					<View className="absolute bottom-0 left-0 max-w-full flex-row items-center gap-1 rounded-tr-md rounded-b-md bg-primary px-2 py-1">
						<SaleTag width={12} height={10} />
						<MarqueeText
							text={discountContent}
							className="font-semibold text-[11.5px] text-content-inverse"
						/>
					</View>
				)}
			</View>
			<Text
				className="font-semibold text-sm text-content-primary"
				numberOfLines={1}
			>
				{storeName}
			</Text>
		</Pressable>
	);
}
