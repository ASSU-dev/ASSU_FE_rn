import { isAxiosError } from "axios";
import { USER_TYPE, type UserType } from "@/entities/user/model/types";
import type {
	LoginFailReason,
	LoginMethod,
	SignupAgreement,
	SignupEntryPoint,
	SignupFailReason,
	SignupFailStage,
	SignupRole,
	SignupStepName,
} from "@/shared/lib/analytics/events";
import { trackEvent } from "@/shared/lib/analytics/trackEvent";
import { getSignupFlowConfig, getSignupFlowVariant } from "../model/flowConfig";
import type { SignupStep } from "../model/types";

// 화면 스텝 id는 집계에 쓰지 않는다. GA에는 이 이름만 보낸다.
const ANALYTICS_STEP: Partial<Record<SignupStep, SignupStepName>> = {
	identity: "identity",
	role: "role",
	school: "school",
	studentInput1: "student_lms",
	studentInput2: "student_agreement",
	studentInput3: "student_agreement",
	partnerCredentials: "partner_credentials",
	partnerCompanyInfo: "partner_company",
	partnerBusinessRegistration: "partner_business_registration",
	adminCredentials: "admin_credentials",
	adminOrganizationType: "admin_organization_type",
	adminOrganizationInfo: "admin_organization_info",
	adminSealRegistration: "admin_seal",
	complete: "complete",
};

export function toSignupRole(
	role: UserType | null | undefined,
): SignupRole | undefined {
	if (role === USER_TYPE.STUDENT) return "student";
	if (role === USER_TYPE.PARTNER) return "partner";
	if (role === USER_TYPE.ADMIN) return "admin";
	return undefined;
}

export function toAnalyticsSignupStep(step: SignupStep) {
	return ANALYTICS_STEP[step];
}

// 앞으로 이동한 경우에만 이전 단계를 완료로 본다. 실패 후 로그인 화면으로 돌아가는 경우는 제외한다.
export function isSignupStepForward(
	from: SignupStep,
	to: SignupStep,
	role: UserType | null,
) {
	if (!toAnalyticsSignupStep(from) || !toAnalyticsSignupStep(to)) return false;
	const order = getSignupFlowConfig(getSignupFlowVariant(role)).stepOrder;
	return order.indexOf(to) > order.indexOf(from);
}

// 서버 문구·이메일·전화번호는 보내지 않고 상태 코드만 범주로 바꾼다.
export function toSignupFailReason(error: unknown): SignupFailReason {
	if (!isAxiosError(error)) return "request_failed";
	if (!error.response) return "connection_failed";
	if (error.response.status === 409) return "duplicate_account";
	return "request_failed";
}

export function toLoginFailReason(error: unknown): LoginFailReason {
	if (!isAxiosError(error)) return "request_failed";
	if (!error.response) return "connection_failed";
	if (error.response.status === 401) return "invalid_credentials";
	if (
		error.response.status === 403 &&
		(error.response.data as { code?: string } | undefined)?.code ===
			"MEMBER_4017"
	) {
		return "account_pending";
	}
	if (
		error.response.status === 404 &&
		(error.response.data as { code?: string } | undefined)?.code ===
			"MEMBER_4001"
	) {
		return "unregistered";
	}
	return "request_failed";
}

export function trackSignupStarted(entryPoint: SignupEntryPoint) {
	trackEvent("signup_started", { entry_point: entryPoint });
}

export function trackSignupRoleSelected(role: UserType) {
	const analyticsRole = toSignupRole(role);
	if (!analyticsRole) return;
	trackEvent("signup_role_selected", { role: analyticsRole });
}

export function trackSignupAgreementToggled(
	agreement: SignupAgreement,
	checked: boolean,
) {
	trackEvent("signup_agreement_toggled", {
		agreement,
		state: checked ? "checked" : "unchecked",
	});
}

export function trackSignupStepViewed(step: SignupStep, role: UserType | null) {
	const analyticsStep = toAnalyticsSignupStep(step);
	if (!analyticsStep) return;
	trackEvent("signup_step_viewed", {
		step: analyticsStep,
		role: toSignupRole(role),
	});
}

export function trackSignupStepCompleted(
	step: SignupStep,
	role: UserType | null,
) {
	const analyticsStep = toAnalyticsSignupStep(step);
	if (!analyticsStep || analyticsStep === "complete") return;
	trackEvent("signup_step_completed", {
		step: analyticsStep,
		role: toSignupRole(role),
	});
}

export function trackSignupFailed(params: {
	failStage: SignupFailStage;
	failReason: SignupFailReason;
	role?: UserType | null;
}) {
	trackEvent("signup_failed", {
		fail_stage: params.failStage,
		fail_reason: params.failReason,
		role: toSignupRole(params.role),
	});
}

export function trackPhoneVerificationCodeSent(
	requestType: "initial" | "resend",
) {
	trackEvent("phone_verification_code_sent", { request_type: requestType });
}

export function trackPhoneVerificationExpired() {
	trackEvent("phone_verification_expired", {});
}

export function trackSignupLmsCancelled() {
	trackEvent("signup_lms_cancelled", {});
}

export function trackSignUp(role: UserType | null | undefined) {
	const method = toSignupRole(role);
	if (!method) return;
	trackEvent("sign_up", { method });
}

export function trackLoginStarted(method: LoginMethod) {
	trackEvent("login_started", { method });
}

export function trackLoginFailed(method: LoginMethod, error: unknown) {
	trackEvent("login_failed", {
		method,
		fail_reason: toLoginFailReason(error),
	});
}

export function trackLoginCancelled(method: LoginMethod) {
	trackEvent("login_cancelled", { method });
}

export function trackLogin(
	method: LoginMethod,
	role: UserType | null | undefined,
) {
	trackEvent("login", { method, role: toSignupRole(role) });
}
