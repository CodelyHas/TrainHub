import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import toast from "react-hot-toast";
import LoginPage from "../pages/LoginPage";
import LogoutButton from "../components/auth/LogoutButton";
import * as authApi from "../features/auth/authApi";
import * as authStorage from "../features/auth/authStorage";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("Authentication Functional Tests (TC-01 to TC-03)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // TC-01: Valid Admin/Staff Login
  it("logs in with valid credentials and redirects to dashboard", async () => {
    const user = userEvent.setup();

    vi.spyOn(authApi, "loginApi").mockResolvedValueOnce({
      token: "fake-jwt-token",
      user: { id: 1, name: "Hasan", email: "admin@trainhub.com", role: "ADMIN" },
    });
    const saveSessionSpy = vi.spyOn(authStorage, "saveAuthSession").mockImplementation(() => {});

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText("staff@trainhub.com"), "admin@trainhub.com");
    await user.type(screen.getByPlaceholderText("Enter your password"), "Admin123!");
    await user.click(screen.getByRole("button", { name: /login/i }));

    expect(authApi.loginApi).toHaveBeenCalledWith({
      email: "admin@trainhub.com",
      password: "Admin123!",
    });
    expect(saveSessionSpy).toHaveBeenCalledWith("fake-jwt-token", expect.objectContaining({ role: "ADMIN" }));
    expect(toast.success).toHaveBeenCalledWith("Login successful");
    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });

  // TC-02: Invalid Login
  it("shows an error toast and stays on login page when credentials are invalid", async () => {
    const user = userEvent.setup();

    vi.spyOn(authApi, "loginApi").mockRejectedValueOnce(new Error("Invalid email or password"));

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText("staff@trainhub.com"), "wrong@trainhub.com");
    await user.type(screen.getByPlaceholderText("Enter your password"), "wrongpass");
    await user.click(screen.getByRole("button", { name: /login/i }));

    expect(toast.error).toHaveBeenCalledWith("Invalid email or password");
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  // TC-03: Logout Flow
  it("opens confirmation modal, clears session, and redirects to /login on confirm", async () => {
    const user = userEvent.setup();
    const clearSessionSpy = vi.spyOn(authStorage, "clearAuthSession").mockImplementation(() => {});

    render(
      <MemoryRouter>
        <LogoutButton />
      </MemoryRouter>
    );

    // Open modal
    await user.click(screen.getByRole("button", { name: /logout/i }));
    expect(screen.getByText("Are you sure you want to log out of your account?")).toBeInTheDocument();

    // Confirm logout inside modal
    await user.click(screen.getByRole("button", { name: /^log out$/i }));

    expect(clearSessionSpy).toHaveBeenCalledOnce();
    expect(toast.success).toHaveBeenCalledWith("Logged out successfully");
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });
});