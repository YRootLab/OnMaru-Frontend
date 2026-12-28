"use client";

export default function AdminPlannerError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      style={{
        padding: "48px 24px",
        borderRadius: 14,
        background: "#fff",
        textAlign: "center",
      }}
    >
      <h2 style={{ margin: 0, color: "#191f28", fontSize: 18 }}>
        운영 상태 화면을 표시하지 못했습니다
      </h2>
      <p style={{ margin: "8px 0 18px", color: "#65707c", fontSize: 13 }}>
        잠시 후 다시 시도해 주세요.
      </p>
      <button
        type="button"
        onClick={reset}
        style={{ minHeight: 38, padding: "0 14px" }}
      >
        다시 시도
      </button>
    </section>
  );
}
