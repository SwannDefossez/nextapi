import { getLeaderboard } from "@/lib/leaderboard";
import { subscribeToLeaderboard } from "@/lib/leaderboard-events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function createEvent(data: string) {
  return `event: leaderboard\ndata: ${data}\n\n`;
}

export async function GET(request: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(encoder.encode(`:${" ".repeat(2048)}\n`));
      controller.enqueue(encoder.encode("retry: 3000\n\n"));

      const leaderboard = await getLeaderboard();
      controller.enqueue(
        encoder.encode(createEvent(JSON.stringify(leaderboard)))
      );

      const unsubscribe = subscribeToLeaderboard((data) => {
        controller.enqueue(encoder.encode(createEvent(data)));
      });

      const pingInterval = setInterval(() => {
        controller.enqueue(encoder.encode(": ping\n\n"));
      }, 15000);

      request.signal.addEventListener("abort", () => {
        clearInterval(pingInterval);
        unsubscribe();
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
