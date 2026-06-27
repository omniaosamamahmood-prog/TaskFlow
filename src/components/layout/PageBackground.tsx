export function PageBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      <div className="absolute -top-20 end-[-4rem] h-64 w-64 rounded-full bg-violet-300/25 blur-3xl sm:h-80 sm:w-80" />
      <div className="absolute top-1/3 start-[-5rem] h-56 w-56 rounded-full bg-indigo-200/20 blur-3xl sm:h-72 sm:w-72" />
      <div className="absolute bottom-0 end-1/4 h-48 w-48 rounded-full bg-indigo-200/25 blur-3xl sm:h-64 sm:w-64" />
    </div>
  );
}
