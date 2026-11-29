import { logEvent } from "./analytics";
import { trackEvent } from "./trackEvent";

jest.mock("./analytics", () => ({
	logEvent: jest.fn(),
}));

describe("trackEvent", () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it("이벤트명과 파라미터를 logEvent로 그대로 전달한다", () => {
		trackEvent("signup_started", { entry_point: "signup_button" });

		expect(logEvent).toHaveBeenCalledWith("signup_started", {
			entry_point: "signup_button",
		});
	});

	it("값이 없는 파라미터는 키째 제외하고 전달한다", () => {
		trackEvent("signup_step_viewed", {
			step: "identity",
			role: undefined,
		});

		expect(logEvent).toHaveBeenCalledWith("signup_step_viewed", {
			step: "identity",
		});
	});

	it("login의 method는 제외하지 않는다", () => {
		trackEvent("login", { method: "lms", role: "student" });

		expect(logEvent).toHaveBeenCalledWith("login", {
			method: "lms",
			role: "student",
		});
	});
});
