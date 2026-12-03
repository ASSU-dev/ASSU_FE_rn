import { AxiosError, type AxiosResponse } from "axios";
import { USER_TYPE } from "@/entities/user/model/types";
import { trackEvent } from "@/shared/lib/analytics/trackEvent";
import {
	isSignupStepForward,
	toAnalyticsSignupStep,
	toLoginFailReason,
	toSignupFailReason,
	toSignupRole,
	trackLoginCancelled,
	trackPhoneVerificationCodeSent,
	trackPhoneVerificationExpired,
	trackSignupAgreementToggled,
	trackSignupFailed,
	trackSignupLmsCancelled,
	trackSignupRoleSelected,
	trackSignupStepViewed,
} from "./signupAnalytics";

function axiosError(status: number, data?: unknown) {
	return new AxiosError("fail", undefined, undefined, undefined, {
		status,
		data,
		statusText: "",
		headers: {},
		config: {},
	} as AxiosResponse);
}

jest.mock("@/shared/lib/analytics/trackEvent", () => ({
	trackEvent: jest.fn(),
}));

describe("signupAnalytics", () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it("역할과 가입 단계를 GA에 쓸 범주 값으로 바꾼다", () => {
		expect(toSignupRole(USER_TYPE.ADMIN)).toBe("admin");
		expect(toSignupRole(null)).toBeUndefined();
		expect(toAnalyticsSignupStep("studentInput1")).toBe("student_lms");
		expect(toAnalyticsSignupStep("studentInput2")).toBe("student_agreement");
		expect(toAnalyticsSignupStep("studentInput3")).toBe("student_agreement");
		expect(toAnalyticsSignupStep("loginForm")).toBeUndefined();
	});

	it("앞으로 이동한 가입 단계만 완료로 본다", () => {
		expect(isSignupStepForward("identity", "role", null)).toBe(true);
		expect(
			isSignupStepForward("studentInput3", "loginForm", USER_TYPE.STUDENT),
		).toBe(false);
		expect(isSignupStepForward("loginForm", "identity", null)).toBe(false);
	});

	it("가입 실패는 상태 코드만 남기고 응답 문구는 쓰지 않는다", () => {
		expect(toSignupFailReason(new Error("이미 존재하는 학번입니다."))).toBe(
			"request_failed",
		);
		expect(
			toSignupFailReason(axiosError(409, { message: "user@school.ac.kr" })),
		).toBe("duplicate_account");
		expect(toSignupFailReason(new AxiosError("network"))).toBe(
			"connection_failed",
		);
	});

	it("로그인 실패를 개인정보 없는 분석 범주로 바꾼다", () => {
		expect(toLoginFailReason(axiosError(401))).toBe("invalid_credentials");
		expect(toLoginFailReason(axiosError(403, { code: "MEMBER_4017" }))).toBe(
			"account_pending",
		);
		expect(toLoginFailReason(axiosError(404, { code: "MEMBER_4001" }))).toBe(
			"unregistered",
		);
	});

	it("로그인 화면은 가입 단계 조회로 기록하지 않는다", () => {
		trackSignupStepViewed("login1", null);
		expect(trackEvent).not.toHaveBeenCalled();
	});

	it("가입 실패 이벤트에 이메일이나 전화번호를 넣지 않는다", () => {
		trackSignupFailed({
			failStage: "signup_submit",
			failReason: "duplicate_account",
			role: USER_TYPE.STUDENT,
		});

		expect(trackEvent).toHaveBeenCalledWith("signup_failed", {
			fail_stage: "signup_submit",
			fail_reason: "duplicate_account",
			role: "student",
		});
	});

	it("추가 퍼널 이벤트도 개인정보 없이 범주 값만 보낸다", () => {
		trackSignupRoleSelected(USER_TYPE.PARTNER);
		trackSignupAgreementToggled("privacy", true);
		trackPhoneVerificationCodeSent("resend");
		trackPhoneVerificationExpired();
		trackSignupLmsCancelled();
		trackLoginCancelled("lms");

		expect(trackEvent).toHaveBeenNthCalledWith(1, "signup_role_selected", {
			role: "partner",
		});
		expect(trackEvent).toHaveBeenNthCalledWith(2, "signup_agreement_toggled", {
			agreement: "privacy",
			state: "checked",
		});
		expect(trackEvent).toHaveBeenNthCalledWith(
			3,
			"phone_verification_code_sent",
			{ request_type: "resend" },
		);
		expect(trackEvent).toHaveBeenNthCalledWith(
			4,
			"phone_verification_expired",
			{},
		);
		expect(trackEvent).toHaveBeenNthCalledWith(5, "signup_lms_cancelled", {});
		expect(trackEvent).toHaveBeenNthCalledWith(6, "login_cancelled", {
			method: "lms",
		});
	});
});
