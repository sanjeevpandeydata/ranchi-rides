export default function SetupBanner({ what }: { what: string }) {
  return (
    <div className="mb-6 rounded-xl border border-black/10 bg-neutral-100 px-4 py-2.5 text-xs text-neutral-500" role="status">
      {what}
    </div>
  );
}
