export { storeQueryKeys, useStorePapers } from "./api/useStorePapers";
export {
	getStoreCategoryLabel,
	STORE_CATEGORIES,
	STORE_CATEGORY_CONFIG_MAP,
	type StoreCategoryConfig,
} from "./config/categories";
export {
	countExtraBenefits,
	formatDistance,
	getDistanceKm,
	getPrimaryAdminName,
	getPrimaryBenefit,
	splitBenefitText,
	toBenefitTextParts,
} from "./lib/mapDisplay";
export {
	logLocationPermissionResult,
	logStoreCategorySelected,
	logStoreSearchCompleted,
	type StoreCategoryEntryPoint,
	type StoreSearchSource,
} from "./lib/storeDiscoveryAnalytics";
export type {
	PaperContentResponseDto,
	StoreBenefit,
	StorePapers,
	StorePapersResponseDto,
} from "./model/api";
export type {
	AdminStoreCardData,
	PopularStore,
	SearchResultStore,
	Store,
	StoreCategory,
	StoreLinkType,
	StoreMarker,
	StorePartnership,
	StudentStoreCardData,
} from "./model/types";
export { StoreListCard } from "./ui/StoreListCard";
