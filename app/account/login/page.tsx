"use client";

import { Suspense } from "react";
import CustomerLoginPage from "./page-inner";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink" />}>
      <CustomerLoginPage />
    </Suspense>
  );
}
