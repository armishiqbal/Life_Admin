"use client";

export interface UserSession {
  email: string;
  authenticated: boolean;
  role: string;
  name?: string;
  loginTime: string;
}

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

const AUTH_STORAGE_KEY = "life_admin_user_session";
const USERS_STORAGE_KEY = "life_admin_registered_users";

// Default pre-registered demo accounts
const DEFAULT_USERS: Record<string, StoredUser> = {
  "executive@lifeadmin.app": {
    id: "usr_executive",
    email: "executive@lifeadmin.app",
    name: "Executive Administrator",
    passwordHash: "password123",
    createdAt: new Date().toISOString(),
  },
  "armiishiqbal@gmail.com": {
    id: "usr_armiish",
    email: "armiishiqbal@gmail.com",
    name: "Armiish Iqbal",
    passwordHash: "password123",
    createdAt: new Date().toISOString(),
  }
};

export const AuthManager = {
  getUsers(): Record<string, StoredUser> {
    if (typeof window === "undefined") return DEFAULT_USERS;
    try {
      const data = localStorage.getItem(USERS_STORAGE_KEY);
      if (!data) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
        return DEFAULT_USERS;
      }
      return { ...DEFAULT_USERS, ...JSON.parse(data) };
    } catch {
      return DEFAULT_USERS;
    }
  },

  saveUsers(users: Record<string, StoredUser>): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  },

  getSession(): UserSession | null {
    if (typeof window === "undefined") return null;
    try {
      const data = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!data) return null;
      return JSON.parse(data);
    } catch {
      return null;
    }
  },

  setSession(session: UserSession): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event("life-admin-auth-updated"));
  },

  clearSession(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(AUTH_STORAGE_KEY);
    window.dispatchEvent(new Event("life-admin-auth-updated"));
  },

  register(name: string, email: string, password: string): UserSession {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim() || cleanEmail.split("@")[0];
    const users = this.getUsers();

    if (users[cleanEmail]) {
      throw new Error("An account with this email already exists. Please sign in.");
    }

    const newUser: StoredUser = {
      id: `usr_${Date.now()}`,
      email: cleanEmail,
      name: cleanName,
      passwordHash: password,
      createdAt: new Date().toISOString(),
    };

    users[cleanEmail] = newUser;
    this.saveUsers(users);

    const session: UserSession = {
      email: cleanEmail,
      name: cleanName,
      authenticated: true,
      role: "SOVEREIGN_USER",
      loginTime: new Date().toISOString(),
    };

    this.setSession(session);
    return session;
  },

  login(email: string, password: string): UserSession {
    const cleanEmail = email.trim().toLowerCase();
    const users = this.getUsers();
    const user = users[cleanEmail];

    if (!user) {
      throw new Error("No account found with this email. Please register first.");
    }

    if (user.passwordHash !== password) {
      throw new Error("Incorrect password. If you forgot it, click 'Forgot Password'.");
    }

    const session: UserSession = {
      email: cleanEmail,
      name: user.name,
      authenticated: true,
      role: "SOVEREIGN_USER",
      loginTime: new Date().toISOString(),
    };

    this.setSession(session);
    return session;
  },

  loginWithGoogle(googleEmail?: string, googleName?: string): UserSession {
    const email = (googleEmail || "armiishiqbal@gmail.com").trim().toLowerCase();
    const name = googleName || (email.includes("@") ? email.split("@")[0] : "Google User");
    
    const users = this.getUsers();
    if (!users[email]) {
      users[email] = {
        id: `usr_google_${Date.now()}`,
        email: email,
        name: name,
        passwordHash: "google_oauth_verified",
        createdAt: new Date().toISOString(),
      };
      this.saveUsers(users);
    }

    const session: UserSession = {
      email: email,
      name: name,
      authenticated: true,
      role: "GOOGLE_VERIFIED_USER",
      loginTime: new Date().toISOString(),
    };

    this.setSession(session);
    return session;
  },

  resetPassword(email: string, newPassword: string): void {
    const cleanEmail = email.trim().toLowerCase();
    const users = this.getUsers();
    
    if (users[cleanEmail]) {
      users[cleanEmail].passwordHash = newPassword;
    } else {
      // Create user with new password
      users[cleanEmail] = {
        id: `usr_${Date.now()}`,
        email: cleanEmail,
        name: cleanEmail.split("@")[0],
        passwordHash: newPassword,
        createdAt: new Date().toISOString(),
      };
    }
    
    this.saveUsers(users);
  }
};
