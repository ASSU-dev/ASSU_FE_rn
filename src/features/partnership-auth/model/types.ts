export interface PartnershipBenefit {
	id: number;
	adminId: number;
	manager: string;
	contents: string;
	partnershipPeriod?: string;
	goods: string[];
	people: number | null;
	cost: number | null;
	type: "INDIVIDUAL" | "GROUP";
	startDate?: string;
	endDate?: string;
}

export interface VerifiedPartnershipStore {
	storeId: number;
	storeName: string;
	benefits: PartnershipBenefit[];
}

export interface PartnershipUsagePayload {
	storeId: number;
	adminId: number;
	tableNumber: "99";
	adminName: string;
	placeName: string;
	partnershipContent: string;
	contentId: number;
	discount?: number;
	userIds?: number[];
}

export interface PartnershipUsageResult {
	// true: 이번 요청으로 스탬프 적립 / false: 오늘 이미 적립 / undefined: 서버가 값을 주지 않음
	stampApplied?: boolean;
}

export interface GroupCertificationSession {
	sessionId: number;
	requiredPeople: number;
	count: number;
	status: "WAITING" | "COMPLETED";
	userIds: number[];
	role: "REPRESENTATIVE" | "PARTICIPANT";
}

export interface GroupCertificationSessionDetail {
	store: VerifiedPartnershipStore;
	benefit: PartnershipBenefit;
	session: GroupCertificationSession;
}

export interface GroupCertificationProgressMessage {
	type: string;
	count: number;
	message?: string;
	userIds?: number[];
}

export interface GroupCertificationQrPayload {
	sessionId: number;
	adminId: number;
}
