import { usernameClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const { deleteUser, signIn, signOut, signUp } = createAuthClient({
  plugins: [usernameClient()],
});
