"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787";

export default function Home() {
  const [questions, setQuestions] = useState([]);
  const [student, setStudent] = useState("");
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadQuestions() {
    setError("");
    try {
      const res = await fetch(`${API_URL}/questions`);
      if (!res.ok) {
        setError(`Серверийн алдаа: ${res.status}`);
        return;
      }
      const data = await res.json();
      setQuestions(data);
    } catch {
      setError("Асуултуудыг татаж чадсангүй");
    }
  }

  useEffect(() => {
    loadQuestions();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!student.trim() || !question.trim()) {
      setError("Нэр, асуултаа бичнэ үү");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student: student.trim(),
          question: question.trim(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.errorMessage || "Алдаа гарлаа");
        setLoading(false);
        return;
      }

      setQuestion("");
      await loadQuestions();
    } catch {
      setError("Сервертэй холбогдож чадсангүй");
    }
    setLoading(false);
  }

  const unanswered = questions.filter((q) => !q.answered);
  const answered = questions.filter((q) => q.answered);

  return (
    <main className="min-h-screen bg-[#fbfaf9] py-10 px-4 text-[#1c1917]">
      <div className="max-w-lg mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold flex items-center gap-2 tracking-tight">
            <span>📮</span>
            <span>Асуултын самбар</span>
          </h1>
          <p className="text-sm text-[#78716c] mt-1">
            Асуулт дээр дарж хариултуудыг нь харна
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#e7e5e4] rounded-2xl p-5 shadow-sm mb-8 space-y-3"
        >
          <input
            type="text"
            placeholder="Таны нэр"
            value={student}
            onChange={(event) => setStudent(event.target.value)}
            className="w-full px-4 py-2.5 border border-[#e7e5e4] rounded-xl text-sm placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[#1c1917]/20 focus:border-[#1c1917]"
          />

          <textarea
            placeholder="Асуултаа бичнэ үү"
            rows={4}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="w-full px-4 py-3 border border-[#e7e5e4] rounded-xl text-sm placeholder:text-[#a8a29e] resize-y focus:outline-none focus:ring-2 focus:ring-[#1c1917]/20 focus:border-[#1c1917]"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-5 bg-[#1c1917] hover:bg-[#292524] active:bg-[#0c0a09] disabled:opacity-60 text-white text-base font-semibold rounded-[10px] cursor-pointer transition-colors duration-200"
          >
            {loading ? "Илгээж байна..." : "Асуух"}
          </button>
        </form>

        <section className="mb-8">
          <h2 className="text-base font-bold text-[#1c1917] mb-3">
            ⏳ Хариулт хүлээж байна ({unanswered.length})
          </h2>

          <div className="space-y-3">
            {unanswered.map((question) => (
              <div
                key={question.id}
                className="bg-white border border-[#e7e5e4] hover:border-[#d6d3d1] rounded-2xl px-5 py-4 flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors"
              >
                <Link
                  href={`/${question.id}`}
                  className="flex-1 flex justify-between min-w-0"
                >
                  <div>
                    <p className="font-semibold text-[20px] text-[#1c1917]">
                      {question.question}
                    </p>
                    <p className="text-sm text-[#78716c] mt-1">
                      {question.student}
                    </p>
                  </div>
                  <p>→</p>
                </Link>
              </div>
            ))}

            {unanswered.length === 0 && (
              <p className="text-sm text-[#a8a29e]">
                Одоогоор хариулаагүй асуулт алга
              </p>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-base font-bold text-[#1c1917] mb-3">
            ✅ Хариулсан ({answered.length})
          </h2>

          <div className="space-y-3">
            {answered.map((question) => (
              <div
                key={question.id}
                className="bg-white border border-[#e7e5e4] hover:border-[#d6d3d1] rounded-2xl px-5 py-4 flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors"
              >
                <Link
                  href={`/${question.id}`}
                  className="flex-1 flex justify-between min-w-0"
                >
                  <div>
                    <p className="font-semibold text-[20px] text-[#1c1917]">
                      {question.question}
                    </p>
                    <p className="text-sm text-[#78716c] mt-1">
                      {question.student}
                    </p>
                  </div>
                  <p>→</p>
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
