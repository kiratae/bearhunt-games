export interface Dictionary {
  common: {
    email: string;
    password: string;
    displayName: string;
    copy: string;
    show: string;
    hide: string;
    suggest: string;
    suggestPassword: string;
    suggested: string;
    or: string;
  };
  strength: {
    weak: string;
    fair: string;
    good: string;
    strong: string;
    atLeast8: string;
    uppercase: string;
    lowercase: string;
    number: string;
    special: string;
  };
  login: {
    title: string;
    forgotPassword: string;
    signIn: string;
    signingIn: string;
    playAsGuest: string;
    startingGuest: string;
    noAccount: string;
    register: string;
    accountCreated: string;
    passwordReset: string;
    invalidCredentials: string;
    guestFailed: string;
  };
  register: {
    title: string;
    sendCode: string;
    sendingCode: string;
    haveAccount: string;
    signIn: string;
    checkEmail: string;
    sentCodeTo: string;
    verificationCode: string;
    codeExpires: string;
    createAccount: string;
    verifying: string;
    resendIn: string;
    didntReceive: string;
    changeEmailOrPassword: string;
    failedSendCode: string;
    verificationFailed: string;
  };
  forgotPassword: {
    title: string;
    subtitle: string;
    sendResetCode: string;
    sending: string;
    rememberIt: string;
    signIn: string;
    failedSendCode: string;
    resetTitle: string;
    sentCodeTo: string;
    verificationCode: string;
    codeExpires: string;
    newPassword: string;
    resetPassword: string;
    resetting: string;
    resendIn: string;
    didntReceive: string;
    changeEmail: string;
    failedResend: string;
    resetFailed: string;
  };
  lobby: {
    title: string;
    welcome: string;
    profile: string;
    signOut: string;
    noGames: string;
    guest: string;
  };
  gameCard: {
    joinGame: string;
    hostGame: string;
    creating: string;
    roomCode: string;
    join: string;
    players: string;
  };
  profile: {
    backToLobby: string;
    title: string;
    accountDetails: string;
    uploadPhoto: string;
    remove: string;
    change: string;
    saveProfile: string;
    saving: string;
    profileUpdated: string;
    failedToSave: string;
    failedToProcessImage: string;
    changePasswordSection: string;
    currentPassword: string;
    newPassword: string;
    suggest: string;
    suggested: string;
    copy: string;
    show: string;
    hide: string;
    passwordChanged: string;
    failedToChangePassword: string;
    changePassword: string;
    changing: string;
  };
  waitingRoom: {
    title: string;
    subtitle: string;
    copied: string;
    copyLink: string;
    playersCount: string;
    host: string;
    numberOfRounds: string;
    waitingForPlayers: string;
    startGame: string;
    waitingForHost: string;
  };
}

export const en: Dictionary = {
  common: {
    email: "Email",
    password: "Password",
    displayName: "Display Name",
    copy: "Copy",
    show: "Show",
    hide: "Hide",
    suggest: "Suggest",
    suggestPassword: "Suggest password",
    suggested: "Suggested",
    or: "or",
  },
  strength: {
    weak: "Weak",
    fair: "Fair",
    good: "Good",
    strong: "Strong",
    atLeast8: "At least 8 characters",
    uppercase: "Uppercase letter (A–Z)",
    lowercase: "Lowercase letter (a–z)",
    number: "Number (0–9)",
    special: "Special character (!@#$…)",
  },
  login: {
    title: "Sign In",
    forgotPassword: "Forgot password?",
    signIn: "Sign In",
    signingIn: "Signing in…",
    playAsGuest: "Play as Guest →",
    startingGuest: "Starting…",
    noAccount: "No account?",
    register: "Register",
    accountCreated: "Account created! You can now sign in.",
    passwordReset: "Password reset successfully. Sign in with your new password.",
    invalidCredentials: "Invalid email or password",
    guestFailed: "Could not start guest session. Please try again.",
  },
  register: {
    title: "Create Account",
    sendCode: "Send Verification Code →",
    sendingCode: "Sending code…",
    haveAccount: "Have an account?",
    signIn: "Sign in",
    checkEmail: "Check your email",
    sentCodeTo: "We sent a 6-digit code to",
    verificationCode: "Verification Code",
    codeExpires: "Code expires in 10 minutes",
    createAccount: "Create Account",
    verifying: "Verifying…",
    resendIn: "Resend in",
    didntReceive: "Didn't receive it? Resend code",
    changeEmailOrPassword: "← Change email or password",
    failedSendCode: "Failed to send code",
    verificationFailed: "Verification failed",
  },
  forgotPassword: {
    title: "Forgot password?",
    subtitle: "Enter your email and we'll send you a reset code.",
    sendResetCode: "Send Reset Code →",
    sending: "Sending…",
    rememberIt: "Remember it?",
    signIn: "Sign in",
    failedSendCode: "Failed to send code",
    resetTitle: "Reset your password",
    sentCodeTo: "We sent a 6-digit code to",
    verificationCode: "Verification Code",
    codeExpires: "Code expires in 10 minutes",
    newPassword: "New Password",
    resetPassword: "Reset Password",
    resetting: "Resetting…",
    resendIn: "Resend in",
    didntReceive: "Didn't receive it? Resend code",
    changeEmail: "← Change email",
    failedResend: "Failed to resend code",
    resetFailed: "Reset failed",
  },
  lobby: {
    title: "Game Lobby",
    welcome: "Welcome,",
    profile: "Profile",
    signOut: "Sign out",
    noGames: "No games available yet.",
    guest: "GUEST",
  },
  gameCard: {
    joinGame: "Join Game",
    hostGame: "Host Game",
    creating: "Creating…",
    roomCode: "Room code",
    join: "Join",
    players: "players",
  },
  profile: {
    backToLobby: "← Lobby",
    title: "Profile",
    accountDetails: "Account Details",
    uploadPhoto: "Upload photo",
    remove: "Remove",
    change: "Change",
    saveProfile: "Save Profile",
    saving: "Saving…",
    profileUpdated: "Profile updated",
    failedToSave: "Failed to save",
    failedToProcessImage: "Failed to process image",
    changePasswordSection: "Change Password",
    currentPassword: "Current Password",
    newPassword: "New Password",
    suggest: "Suggest",
    suggested: "Suggested",
    copy: "Copy",
    show: "Show",
    hide: "Hide",
    passwordChanged: "Password changed",
    failedToChangePassword: "Failed to change password",
    changePassword: "Change Password",
    changing: "Changing…",
  },
  waitingRoom: {
    title: "Waiting Room",
    subtitle: "Share the link or room code with your friend",
    copied: "Copied!",
    copyLink: "Copy Link",
    playersCount: "Players",
    host: "HOST",
    numberOfRounds: "Number of rounds",
    waitingForPlayers: "Waiting for players…",
    startGame: "Start Game",
    waitingForHost: "Waiting for the host to start the game…",
  },
};
