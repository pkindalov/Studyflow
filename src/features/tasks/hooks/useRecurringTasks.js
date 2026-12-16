import { useState, useEffect, useCallback } from "react";
import { generateId } from "../../../shared/utils/id";

const STORAGE_KEY = "studyflow_recurring";

const isStartDayOfMonth = function(date, start) {
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return date.getDate() === Math.min(start.getDate(), daysInMonth);
}

export const appliesToDate = function(template, dateKey) {
  if (dateKey < template.startDate) return false;
  if (template.endDate && dateKey > template.endDate) return false;
  if (template.skippedDates?.includes(dateKey)) return false;
  const date = new Date(dateKey + "T12:00:00");
  const start = new Date(template.startDate + "T12:00:00");

  switch (template.recurrence) {
    case "daily":   return true;
    case "weekly":  return date.getDay() === start.getDay();
    case "monthly": return isStartDayOfMonth(date, start);
    case "yearly":  return date.getMonth() === start.getMonth() && isStartDayOfMonth(date, start);
    default:        return false;
  }
}

export const useRecurringTasks = function() {
  const [recurringTasks, setRecurringTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recurringTasks));
  }, [recurringTasks]);

  const addRecurring = useCallback((text, imageUrl, priority, recurrence, startDate, endDate = "") => {
    const id = generateId();
    setRecurringTasks((prev) => [
      ...prev,
      { id, text, imageUrl: imageUrl || "", priority: !!priority, recurrence, startDate, endDate: endDate || "", skippedDates: [] },
    ]);
    return id;
  }, []);

  const updateRecurring = useCallback((id, text, imageUrl, priority, recurrence, startDate, endDate) => {
    setRecurringTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, text, imageUrl: imageUrl || "", priority: !!priority, recurrence, startDate, endDate: endDate || "" }
          : t,
      ),
    );
  }, []);

  const deleteRecurring = useCallback((id) => {
    setRecurringTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const skipDate = useCallback((id, dateKey) => {
    setRecurringTasks((prev) =>
      prev.map((t) =>
        t.id === id && !(t.skippedDates || []).includes(dateKey)
          ? { ...t, skippedDates: [...(t.skippedDates || []), dateKey] }
          : t,
      ),
    );
  }, []);

  const clearAllRecurring = useCallback(() => setRecurringTasks([]), []);

  return { recurringTasks, addRecurring, updateRecurring, deleteRecurring, skipDate, clearAllRecurring };
}
