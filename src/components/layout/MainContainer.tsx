import type { ReactNode } from "react";

type MainContainerProps = {
  children: ReactNode;
  centered?: boolean;
  wide?: boolean;
  className?: string;
};

export function MainContainer({
  children,
  centered = false,
  wide = false,
  className = "",
}: MainContainerProps) {
  const widthClass = wide ? "max-w-[90rem]" : "max-w-6xl";

  if (centered) {
    return (
      <main
        className={`mx-auto flex min-h-0 w-full ${widthClass} flex-1 flex-col items-center justify-center overflow-hidden px-4 py-4 sm:px-6 ${className}`}
      >
        {children}
      </main>
    );
  }

  return (
    <main
      className={`relative mx-auto flex min-h-0 w-full min-w-0 ${widthClass} flex-1 flex-col overflow-y-auto px-3 py-6 sm:px-6 sm:py-8 ${className}`}
    >
      {children}
    </main>
  );
}
