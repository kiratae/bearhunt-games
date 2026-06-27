export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/lobby", "/room/:path*", "/profile"],
};
