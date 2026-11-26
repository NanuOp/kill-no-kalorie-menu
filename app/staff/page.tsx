"use client";

import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CustomerGate from "@/components/platform/CustomerGate";

export default function StaffPage() {
  return (
    <>
      <Nav />
      <CustomerGate>
        <div className="min-h-[60vh] bg-paper px-6 py-16 text-center">
          <p className="font-mono text-sm text-ink/50">Staff dashboard coming soon.</p>
        </div>
      </CustomerGate>
      <Footer />
    </>
  );
}
