"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";

function SlugLayoutInner({ children }) {
  const params = useParams();
  const slug = params?.slug;

  return (
    <div data-slug={slug} className="min-h-screen">
      {children}
    </div>
  );
}

export default function SlugLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <SlugLayoutInner>{children}</SlugLayoutInner>
    </Suspense>
  );
}