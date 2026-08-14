"use client";

import { useState } from "react";
import type { Assessment } from "@/types";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function toDateKey(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export default function CalendarView({
  assessments,
  onToggle,
}: {
  assessments: Assessment[];
  onToggle: (id: string, completed: boolean) => void;
}) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const byDate = new Map<string, Assessment[]>();
  for (const a of assessments) {
    const list = byDate.get(a.due_date) ?? [];
    list.push(a);
    byDate.set(a.due_date, list);
  }

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = toDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const cells: (number | null)[] = [
    ...Array(firstDayOfMonth).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function goPrevMonth() {
    if (month === 0) {
      setYear(year - 1);
      setMonth(11);
    } else {
      setMonth(month - 1);
    }
    setSelectedDate(null);
  }

  function goNextMonth() {
    if (month === 11) {
      setYear(year + 1);
      setMonth(0);
    } else {
      setMonth(month + 1);
    }
    setSelectedDate(null);
  }

  const selectedItems = selectedDate ? byDate.get(selectedDate) ?? [] : [];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={goPrevMonth}
          className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
          aria-label="이전 달"
        >
          ‹
        </button>
        <h2 className="text-base font-bold text-gray-900">
          {year}년 {month + 1}월
        </h2>
        <button
          onClick={goNextMonth}
          className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
          aria-label="다음 달"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-400">
        {WEEKDAYS.map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />;
          const key = toDateKey(year, month, day);
          const items = byDate.get(key) ?? [];
          const isToday = key === todayKey;
          const isSelected = key === selectedDate;
          return (
            <button
              key={key}
              onClick={() => setSelectedDate(isSelected ? null : key)}
              className={`flex h-16 flex-col items-center rounded-lg border p-1 text-left ${
                isSelected
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-100 bg-white"
              }`}
            >
              <span
                className={`text-xs ${
                  isToday
                    ? "flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 font-bold text-white"
                    : "text-gray-600"
                }`}
              >
                {day}
              </span>
              {items.length > 0 && (
                <span className="mt-1 flex flex-wrap justify-center gap-0.5">
                  {items.slice(0, 3).map((it) => (
                    <span
                      key={it.id}
                      className={`h-1.5 w-1.5 rounded-full ${
                        it.completed ? "bg-gray-300" : "bg-red-400"
                      }`}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-gray-700">
            {selectedDate} 마감
          </p>
          {selectedItems.length === 0 ? (
            <p className="text-sm text-gray-400">이 날짜에는 일정이 없어요.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {selectedItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2 rounded-lg border border-gray-100 bg-white p-2"
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => onToggle(item.id, !item.completed)}
                    className="h-4 w-4 accent-blue-600"
                  />
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                    {item.subject}
                  </span>
                  <span
                    className={`text-sm ${
                      item.completed ? "text-gray-400 line-through" : "text-gray-900"
                    }`}
                  >
                    {item.title}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
