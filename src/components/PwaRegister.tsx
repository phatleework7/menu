"use client";

import { useEffect, useState } from "react";

export default function PwaRegister() {
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    if (registered) return;
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    // Đăng ký service worker để hỗ trợ cài đặt PWA + cache cơ bản.
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => setRegistered(true))
      .catch(() => {
        // MVP: bỏ qua lỗi đăng ký (vẫn chạy được bình thường).
      });
  }, [registered]);

  return null;
}

