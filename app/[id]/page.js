"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787";

export default function QuestionDetail() {
  const { id } = useParams();
  const [questionItem, setQuestionItem] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [author, setAuthor] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadDetail() {
    setError("");
    try {
      const [qRes, aRes] = await Promise.all([
        fetch(`${API_URL}/questions/${id}`),
        fetch(`${API_URL}/questions/${id}/answers`),
      ]);

      if (!qRes.ok) {
        setError("Асуулт олдсонгүй");
        return;
      }

      const qData = await qRes.json();
      const aData = aRes.ok ? await aRes.json() : [];

      setQuestionItem(qData);
      setAnswers(aData);
    } catch {
      setError("Мэдээлэл татаж чадсангүй");
    }
  }

  useEffect(() => {
    if (id) {
      loadDetail();
    }
  }, [id]);

  async function handleAnswerSubmit(e) {
    e.preventDefault();
    setError("");

    if (!author.trim() || !answer.trim()) {
      setError("Нэр, хариултаа бичнэ үү");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/questions/${id}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: author.trim(),
          answer: answer.trim(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.errorMessage || "Хариулт илгээж чадсангүй");
        setLoading(false);
        return;
      }

      setAnswer("");
      await loadDetail();
    } catch {
      setError("Сервертэй холбогдож чадсангүй");
    }
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#fbfaf9] py-10 px-4 text-[#1c1917]">
      <div className="max-w-lg mx-auto">
        <Link
          href="/"
          className="inline-block text-sm text-[#78716c] hover:text-[#1c1917] mb-5"
        >
          ← Буцах
        </Link>

        {questionItem && (
          <div className="bg-white border border-[#e7e5e4] rounded-2xl p-5 shadow-sm mb-6">
            <h1 className="text-xl font-bold">{questionItem.question}</h1>
            <p className="text-xs text-[#78716c] mt-2">
              {questionItem.student}
            </p>
          </div>
        )}

        <form
          onSubmit={handleAnswerSubmit}
          className="bg-white border border-[#e7e5e4] rounded-2xl p-5 shadow-sm mb-8 space-y-3"
        >
          <input
            type="text"
            placeholder="Таны нэр"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="w-full px-4 py-2.5 border border-[#e7e5e4] rounded-xl text-sm placeholder:text-[#a8a29e]"
          />

          <textarea
            placeholder="Хариултаа бичнэ үү"
            rows={3}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className="w-full px-4 py-3 border border-[#e7e5e4] rounded-xl text-sm placeholder:text-[#a8a29e] resize-y"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-5 bg-[#1c1917] hover:bg-[#292524] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
          >
            {loading ? "Илгээж байна..." : "Хариулах"}
          </button>
        </form>

        <section className="space-y-3">
          <h2 className="text-base font-bold">Хариултууд ({answers.length})</h2>

          {answers.map((answer) => (
            <div
              key={answer.id}
              className="bg-white border border-[#e7e5e4] rounded-2xl px-5 py-4 flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-sm text-[#1c1917]">{answer.answer}</p>
                <p className="text-xs text-[#78716c] mt-1">{answer.author}</p>
              </div>
            </div>
          ))}

          {answers.length === 0 && (
            <p className="text-sm text-[#a8a29e]">Одоогоор хариулт алга</p>
          )}
        </section>
      </div>
    </main>
  );
}
