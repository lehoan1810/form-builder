export function BuilderSkeleton() {
  return (
    <div role="status" className="grid h-dvh grid-rows-[56px_1fr] bg-slate-100">
      <span className="sr-only">Đang tải trình chỉnh sửa…</span>
      <div className="border-b border-slate-200 bg-white" />
      <div className="grid grid-cols-[260px_1fr_300px]">
        <div className="border-r border-slate-200 bg-white" />
        <div className="m-6 animate-pulse rounded-lg bg-white" />
        <div className="border-l border-slate-200 bg-white" />
      </div>
    </div>
  );
}
