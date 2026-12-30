import { ViewTransition } from "react";

/** Wraps each page's content so moving between pages is animated and the header stays still. */
export default function Page({ children, className = "" }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="main" tabIndex={-1} className={`outline-none ${className}`}>
        {children}
      </main>
    </ViewTransition>
  );
}
