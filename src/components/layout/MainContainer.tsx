import type { ReactNode } from "react";

type MainContainerProps = {
  children: ReactNode;
  centered?: boolean;
  className?: string;
};

export function MainContainer({
  children,
  centered = false,
  className = "",
}: MainContainerProps) {
  if (centered) {
    return (
      <main
        className={`flex w-full min-w-0 flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-10 ${className}`}
      >
        {children}
      </main>
    );
  }

  return (
    <main className={`w-full min-w-0 flex-1 ${className}`}>
      <div className="mx-auto w-full min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        {children}
      </div>
    </main>
  );
}
