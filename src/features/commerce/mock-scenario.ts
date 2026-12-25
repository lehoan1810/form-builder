const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const ERRORS: Record<string, string> = {
  400: "Yêu cầu không hợp lệ.",
  404: "Không tìm thấy dữ liệu.",
  409: "Dữ liệu đã thay đổi.",
  500: "Máy chủ gặp lỗi.",
};

/** Giả lập tình huống mạng cho Mock API: ?mock=slow | timeout | 400 | 404 | 409 | 500. */
export async function mockScenario(request: Request): Promise<Response | null> {
  const scenario = new URL(request.url).searchParams.get("mock");
  if (!scenario) return null;
  if (scenario === "slow") await wait(2_000);
  if (scenario === "timeout") {
    await wait(30_000);
    return Response.json({ error: "Hết thời gian chờ." }, { status: 504 });
  }
  const error = ERRORS[scenario];
  return error ? Response.json({ error }, { status: Number(scenario) }) : null;
}
