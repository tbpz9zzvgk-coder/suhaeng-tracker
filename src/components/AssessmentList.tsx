"use client";

import type { Assessment } from "@/types";
import { formatDday, ddayColorClass, getDdayCount } from "@/lib/dday";

export default function AssessmentList({
  assessments,
  onToggle,
  onDelete,
}: {
  assessments: Assessment[];
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}) {
  if (assessments.length === 0) {
    return (
      <div className="mt-16 text-center text-gray-400">
        <p className="text-sm">등록된 수행평가가 없어요.</p>
        <p className="text-sm">오른쪽 아래 + 버튼으로 추가해보세요.</p>
      </div>
    );
  }

  const sorted = [...assessments].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return getDdayCount(a.due_date) - getDdayCount(b.due_date);
  });

  return (
    <ul className="flex flex-col gap-2">
      {sorted.map((item) => (
        <li
          key={item.id}
          className={`flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-3 shadow-sm ${
            item.completed ? "opacity-60" : ""
          }`}
        >
          <input
            type="checkbox"
            checked={item.completed}
            onChange={() => onToggle(item.id, !item.completed)}
            className="mt-1 h-5 w-5 shrink-0 accent-blue-600"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                {item.subject}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ddayColorClass(
                  item.due_date,
                  item.completed
                )}`}
              >
                {formatDday(item.due_date)}
              </span>
            </div>
            <p
              className={`mt-1 truncate text-sm font-medium text-gray-900 ${
                item.completed ? "line-through" : ""
              }`}
            >
              {item.title}
            </p>
            {item.description && (
              <p className="mt-0.5 truncate text-xs text-gray-400">
                {item.description}
              </p>
            )}
            <p className="mt-0.5 text-xs text-gray-400">
              마감 {item.due_date}
            </p>
          </div>
          <button
            onClick={() => onDelete(item.id)}
            className="shrink-0 rounded-full p-1 text-gray-300 hover:bg-gray-100 hover:text-red-500"
            aria-label="삭제"
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
