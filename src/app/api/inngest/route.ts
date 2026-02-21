import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { runScan } from "@/lib/inngest/scan-function";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [runScan],
});
