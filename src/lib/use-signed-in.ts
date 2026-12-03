"use client";

import { authClient } from "@/lib/auth-client";
import { IS_PREVIEW } from "@/lib/preview";

/** Whether someone is signed in. In the static preview there is no server, so it never asks. */
export const useSignedIn: () => { signedIn: boolean; userId: string | null } = IS_PREVIEW
  ? () => ({ signedIn: false, userId: null })
  : () => {
      const user = authClient.useSession().data?.user;
      return { signedIn: !!user, userId: user?.id ?? null };
    };
