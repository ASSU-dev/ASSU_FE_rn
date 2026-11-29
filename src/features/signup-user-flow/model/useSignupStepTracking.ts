import { useEffect, useRef } from "react";
import type { UserType } from "@/entities/user/model/types";
import {
	isSignupStepForward,
	toAnalyticsSignupStep,
	trackPhoneVerificationExpired,
	trackSignupStepCompleted,
	trackSignupStepViewed,
} from "../lib/signupAnalytics";
import type { SignupStep } from "./types";

// 가입 단계가 바뀔 때 진입을 기록하고, 앞 단계로 넘어간 경우에만 이전 단계를 완료로 기록한다.
export function useSignupStepTracking(
	step: SignupStep,
	role: UserType | null,
	isPhoneVerificationExpired: boolean,
) {
	const prevStep = useRef<SignupStep | null>(null);
	const lastViewedAnalyticsStep = useRef<string | null>(null);
	const wasPhoneVerificationExpired = useRef(false);

	useEffect(() => {
		const from = prevStep.current;
		prevStep.current = step;
		const analyticsStep = toAnalyticsSignupStep(step);
		const previousAnalyticsStep = from
			? toAnalyticsSignupStep(from)
			: undefined;

		if (
			from &&
			previousAnalyticsStep &&
			analyticsStep &&
			previousAnalyticsStep !== analyticsStep &&
			isSignupStepForward(from, step, role)
		) {
			trackSignupStepCompleted(from, role);
		}
		if (analyticsStep && lastViewedAnalyticsStep.current !== analyticsStep) {
			lastViewedAnalyticsStep.current = analyticsStep;
			trackSignupStepViewed(step, role);
		}
	}, [role, step]);

	useEffect(() => {
		if (isPhoneVerificationExpired && !wasPhoneVerificationExpired.current) {
			trackPhoneVerificationExpired();
		}
		wasPhoneVerificationExpired.current = isPhoneVerificationExpired;
	}, [isPhoneVerificationExpired]);
}
