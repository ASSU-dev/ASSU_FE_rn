// 회원가입·로그인 퍼널 GA 이벤트 명세 (Notion "ASSU GA" 제안서 기준).
// 이벤트명·속성값은 제안 초안이며, 명세서가 확정되면 이 파일과 함께 갱신한다.
// 제휴 혜택 이벤트를 추가하는 PR과 이 맵을 합친다.

export type SignupRole = "student" | "partner" | "admin";

export type SignupEntryPoint = "signup_button" | "lms_unregistered";

export type SignupAgreement = "all" | "privacy" | "marketing";

// 로그인 화면(login1, loginForm)은 가입 단계가 아니므로 포함하지 않는다.
export type SignupStepName =
	| "identity"
	| "role"
	| "school"
	| "student_lms"
	| "student_agreement"
	| "partner_credentials"
	| "partner_company"
	| "partner_business_registration"
	| "admin_credentials"
	| "admin_organization_type"
	| "admin_organization_info"
	| "admin_seal"
	| "complete";

export type SignupFailStage =
	| "phone_send"
	| "phone_verify"
	| "student_lms"
	| "email_check"
	| "signup_submit";

export type SignupFailReason =
	| "invalid_input"
	| "duplicate_account"
	| "duplicate_email"
	| "missing_lms_auth"
	| "request_failed"
	| "connection_failed";

export type LoginMethod = "email" | "lms";

export type LoginFailReason =
	| "invalid_credentials"
	| "account_pending"
	| "unregistered"
	| "request_failed"
	| "connection_failed";

type SignupStartedParams = {
	entry_point: SignupEntryPoint;
};

type SignupRoleSelectedParams = {
	role: SignupRole;
};

type SignupAgreementToggledParams = {
	agreement: SignupAgreement;
	state: "checked" | "unchecked";
};

type SignupStepParams = {
	step: SignupStepName;
	role?: SignupRole;
};

type SignupFailedParams = {
	fail_stage: SignupFailStage;
	fail_reason: SignupFailReason;
	role?: SignupRole;
};

// GA4 추천 이벤트. method는 가입 유형이다.
type SignUpParams = {
	method: SignupRole;
};

// GA4 추천 이벤트. method는 로그인 수단, role은 로그인한 계정 유형이다.
type LoginParams = {
	method: LoginMethod;
	role?: SignupRole;
};

type LoginStartedParams = {
	method: LoginMethod;
};

type LoginFailedParams = {
	method: LoginMethod;
	fail_reason: LoginFailReason;
};

type LoginCancelledParams = {
	method: LoginMethod;
};

export type AnalyticsEventMap = {
	signup_started: SignupStartedParams;
	signup_role_selected: SignupRoleSelectedParams;
	signup_agreement_toggled: SignupAgreementToggledParams;
	signup_step_viewed: SignupStepParams;
	signup_step_completed: SignupStepParams;
	signup_failed: SignupFailedParams;
	phone_verification_code_sent: { request_type: "initial" | "resend" };
	phone_verification_expired: Record<string, never>;
	signup_lms_cancelled: Record<string, never>;
	sign_up: SignUpParams;
	login_started: LoginStartedParams;
	login_failed: LoginFailedParams;
	login_cancelled: LoginCancelledParams;
	login: LoginParams;
};
