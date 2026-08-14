"use client";

import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import type { Assessment, NewAssessment } from "@/types";
import AssessmentList from "@/components/AssessmentList";
import CalendarView from "@/components/CalendarView";
import AssessmentForm from "@/components/AssessmentForm";

export default function Home() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [view, setView] = useState<"list" | "calendar">("list");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    async function load() {
      const { data } = await supabase
        .from("assessments")
        .select("*")
        .order("due_date", { ascending: true });
      setAssessments(data ?? []);
      setLoading(false);
    }
    load();

    const channel = supabase
      .channel("assessments-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "assessments" },
        () => {
          load();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function handleAdd(value: NewAssessment) {
    const { error } = await supabase.from("assessments").insert(value);
    if (error) throw error;
  }

  async function handleToggle(id: string, completed: boolean) {
    setAssessments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, completed } : a))
    );
    await supabase.from("assessments").update({ completed }).eq("id", id);
  }

  async function handleDelete(id: string) {
    setAssessments((prev) => prev.filter((a) => a.id !== id));
    await supabase.from("assessments").delete().eq("id", id);
  }

  if (!isSupabaseConfigured) {
    return (
      <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-lg font-bold text-gray-900">
          아직 데이터베이스 연결이 안 됐어요
        </h1>
        <p className="text-sm text-gray-500">
          .env.local 파일에 NEXT_PUBLIC_SUPABASE_URL과
          NEXT_PUBLIC_SUPABASE_ANON_KEY를 설정하면 바로 사용할 수 있어요.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6">
      <header className="mb-4">
        <h1 className="text-xl font-bold text-gray-900">
          대신고 1학년 5반 수행평가
        </h1>
        <p className="text-sm text-gray-400">다같이 등록하고 체크해요</p>
      </header>

      <div className="mb-4 flex rounded-full bg-gray-100 p-1">
        <button
          onClick={() => setView("list")}
          className={`flex-1 rounded-full py-1.5 text-sm font-medium ${
            view === "list" ? "bg-white shadow text-gray-900" : "text-gray-500"
          }`}
        >
          목록
        </button>
        <button
          onClick={() => setView("calendar")}
          className={`flex-1 rounded-full py-1.5 text-sm font-medium ${
            view === "calendar"
              ? "bg-white shadow text-gray-900"
              : "text-gray-500"
          }`}
        >
          캘린더
        </button>
      </div>

      {loading ? (
        <p className="mt-16 text-center text-sm text-gray-400">
          불러오는 중...
        </p>
      ) : view === "list" ? (
        <AssessmentList
          assessments={assessments}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
      ) : (
        <CalendarView assessments={assessments} onToggle={handleToggle} />
      )}

      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-2xl text-white shadow-lg hover:bg-blue-700"
        aria-label="수행평가 추가"
      >
        +
      </button>

      {showForm && (
        <AssessmentForm onSubmit={handleAdd} onClose={() => setShowForm(false)} />
      )}
    </main>
  );
}
