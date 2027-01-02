import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "gready_flashcards_status_v2";
const MIXED_DECK_ID = "mixed-all";
const MIXED_DECK_SIZE = 15;

// ชุดข้อมูลแฟลชการ์ด 4 หมวด หมวดละ 5 ใบ (รวม 20 ใบ)
const DECKS = [
  {
    id: "math",
    label: "อนุกรมและคณิต",
    cards: [
      {
        id: "m1",
        topic: "อนุกรมผลต่าง",
        front: "อนุกรมผลต่าง",
        back: "ผลต่างระหว่างพจน์ติดกันเพิ่มขึ้นหรือลดลงเป็นลำดับ เช่น +2, +4, +6, +8",
      },
      {
        id: "m2",
        topic: "ร้อยละซ้อน",
        front: "ลดราคา 20% แล้วลดเพิ่มอีก 10%",
        back: "คิดซ้อนกัน เหลือ 0.8 × 0.9 = 0.72 (ลดสุทธิ 28%)",
      },
      {
        id: "m3",
        topic: "เงื่อนไขสัญลักษณ์",
        front: "A > B และ B ≥ C สรุป A กับ C ได้ไหม",
        back: "สรุปได้ว่า A > C เสมอ เพราะเครื่องหมายไปทางเดียวกันและมี > อย่างน้อยหนึ่งตัว",
      },
      {
        id: "m4",
        topic: "สัดส่วนและเวลา",
        front: "งาน 1 ชิ้นใช้ 6 คน ทำงานเสร็จใน 10 วัน ถ้าใช้ 12 คนจะเสร็จกี่วัน",
        back: "แปรผกผันกัน: (6 × 10) / 12 = 5 วัน",
      },
      {
        id: "m5",
        topic: "อนุกรมเรขาคณิต",
        front: "ลำดับ 3, 6, 12, 24 พจน์ถัดไปคืออะไร",
        back: "คูณ 2 ต่อเนื่อง พจน์ถัดไปคือ 48",
      },
    ],
  },
  {
    id: "law",
    label: "กฎหมายภาค ก",
    cards: [
      {
        id: "l1",
        topic: "ระเบียบบริหารราชการ",
        front: "ราชการบริหารส่วนกลางมีอะไรบ้าง",
        back: "สำนักนายกรัฐมนตรี กระทรวง ทบวง และกรม",
      },
      {
        id: "l2",
        topic: "วิธีปฏิบัติราชการ",
        front: "คำสั่งทางปกครองด้วยวาจาต้องทำอย่างไร",
        back: "ต้องยืนยันเป็นหนังสือตามคำขอของผู้มีส่วนได้เสียภายใน 7 วัน",
      },
      {
        id: "l3",
        topic: "วินัยข้าราชการ",
        front: "การละเมิดในการปฏิบัติหน้าที่รัฐต้องรับผิดอย่างไร",
        back: "หน่วยงานของรัฐต้องรับผิดต่อผู้เสียหาย ส่วนเจ้าหน้าที่รับผิดเฉพาะกรณีจงใจหรือประมาทเลินเล่ออย่างร้ายแรง",
      },
      {
        id: "l4",
        topic: "มาตรฐานทางจริยธรรม",
        front: "หลักการยึดมั่นในสิ่งที่ถูกต้องดีงามตรงกับข้อใด",
        back: "การยึดมั่นในคุณธรรมและจริยธรรม รวมถึงการคำนึงถึงประโยชน์ส่วนรวมมากกว่าประโยชน์ส่วนตัว",
      },
      {
        id: "l5",
        topic: "กฎหมายข้อมูลข่าวสาร",
        front: "ข้อมูลข่าวสารของราชการที่เปิดเผยไม่ได้มีลักษณะใด",
        back: "ข้อมูลที่อาจกระทบต่อความมั่นคงของรัฐ ความปลอดภัย หรือการบังคับใช้กฎหมาย",
      },
    ],
  },
  {
    id: "thai",
    label: "ภาษาไทย",
    cards: [
      {
        id: "t1",
        topic: "การตีความ",
        front: "ข้อเท็จจริงต่างจากข้อคิดเห็นอย่างไร",
        back: "ข้อเท็จจริงพิสูจน์ได้ ส่วนข้อคิดเห็นมีคำแสดงอารมณ์ ค่านิยม หรือการคาดคะเน",
      },
      {
        id: "t2",
        topic: "ระดับภาษา",
        front: 'คำว่า "ดำเนินการ" อยู่ระดับภาษาใด',
        back: "ระดับพิธีการหรือภาษาราชการ",
      },
      {
        id: "t3",
        topic: "การสรุปความ",
        front: "ใจความสำคัญของย่อหน้ามักอยู่ที่ส่วนใด",
        back: "มักอยู่ที่ต้นย่อหน้า ท้ายย่อหน้า หรือกระจายอยู่ทั้งย่อหน้าเมื่อต้องสรุปเอง",
      },
      {
        id: "t4",
        topic: "การใช้คำ",
        front: 'คำว่า "อนุญาต" เขียนถูกต้องหรือไม่',
        back: "ถูกต้อง ไม่ต้องมีสระอุหรือตัวการันต์เพิ่มเติม",
      },
      {
        id: "t5",
        topic: "สำนวนไทย",
        front: "ตำน้ำพริกละลายแม่น้ำหมายถึงอะไร",
        back: "ลงทุนหรือลงแรงทำสิ่งใดโดยสูญเปล่า ไม่คุ้มค่ากับผลที่ได้รับ",
      },
    ],
  },
  {
    id: "eng",
    label: "ภาษาอังกฤษ",
    cards: [
      {
        id: "e1",
        topic: "Collocation",
        front: "make a decision / take responsibility",
        back: "ใช้คู่คำให้ถูกตามบริบท: make ใช้กับ decision ส่วน take ใช้กับ responsibility",
      },
      {
        id: "e2",
        topic: "Grammar",
        front: "Despite + Noun / Although + ?",
        back: "Despite/In spite of ตามด้วยนามหรือ V-ing ส่วน Although/Though ตามด้วยประโยค (Subject + Verb)",
      },
      {
        id: "e3",
        topic: "Tense",
        front: "By the time + V2, Subject + ?",
        back: "ใช้คู่กับ Past Perfect (had + V3) เพื่อบอกเหตุการณ์ที่เกิดก่อนอีกเหตุการณ์ในอดีต",
      },
      {
        id: "e4",
        topic: "Vocabulary",
        front: "implement แปลว่าอะไรในบริบทงานนโยบาย",
        back: "นำมาปฏิบัติหรือบังคับใช้ (เช่น implement a new policy)",
      },
      {
        id: "e5",
        topic: "Preposition",
        front: "accountable ___ something",
        back: "ใช้คู่กับ for (accountable for = ต้องรับผิดชอบต่อผลที่เกิดขึ้น)",
      },
    ],
  },
];

// สุ่มลำดับการ์ดด้วย Fisher-Yates shuffle
function shuffleCards(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// โหลดสถานะความจำจาก localStorage อย่างปลอดภัย
function loadStatus() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

export default function App() {
  // รวมการ์ดทุกหมวดเพื่อใช้สร้างกอง "สุ่มรวมทุกเรื่อง" 15 ใบ
  const allCards = useMemo(
    () =>
      DECKS.flatMap((deck) =>
        deck.cards.map((card) => ({ ...card, deckId: deck.id, deckLabel: deck.label }))
      ),
    []
  );

  const [deckId, setDeckId] = useState(DECKS[0].id);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [mixedIds, setMixedIds] = useState(() =>
    shuffleCards(allCards)
      .slice(0, MIXED_DECK_SIZE)
      .map((card) => card.id)
  );
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewBanner, setReviewBanner] = useState("");
  const [statusMap, setStatusMap] = useState(loadStatus);

  // บันทึกสถานะจำได้ / ยังไม่แน่ใจ ลง localStorage อัตโนมัติ
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(statusMap));
    } catch {
      // ข้ามกรณี storage เต็มหรือถูกบล็อก
    }
  }, [statusMap]);

  const cards = useMemo(() => {
    void shuffleSeed;
    if (deckId === MIXED_DECK_ID) {
      const cardById = new Map(allCards.map((card) => [card.id, card]));
      return mixedIds.map((id) => cardById.get(id)).filter(Boolean);
    }
    const found = DECKS.find((deck) => deck.id === deckId) ?? DECKS[0];
    return found.cards;
  }, [allCards, deckId, mixedIds, shuffleSeed]);

  const activeDeckLabel =
    deckId === MIXED_DECK_ID
      ? "สุ่มรวมทุกเรื่อง"
      : (DECKS.find((deck) => deck.id === deckId) ?? DECKS[0]).label;

  // ตรวจว่าหมวดหรือกองนั้นจำได้ครบทุกใบหรือยัง
  const isDeckMastered = (targetDeckId) => {
    if (targetDeckId === MIXED_DECK_ID) {
      return (
        mixedIds.length > 0 &&
        mixedIds.every((id) => statusMap[id] === "known")
      );
    }
    const deck = DECKS.find((item) => item.id === targetDeckId);
    return Boolean(deck && deck.cards.every((card) => statusMap[card.id] === "known"));
  };

  const currentCard = cards[index] ?? cards[0];
  const knownCount = cards.filter((card) => statusMap[card.id] === "known").length;
  const deckCompleted = isDeckMastered(deckId);

  function selectDeck(nextId) {
    setDeckId(nextId);
    setIndex(0);
    setFlipped(false);
    setReviewBanner("");
    if (nextId === MIXED_DECK_ID) {
      const nextIds = shuffleCards(allCards)
        .slice(0, MIXED_DECK_SIZE)
        .map((card) => card.id);
      setMixedIds(nextIds);
      setShuffleSeed((n) => n + 1);
    }
  }

  function handleShuffle() {
    if (deckId === MIXED_DECK_ID) {
      const nextIds = shuffleCards(allCards)
        .slice(0, MIXED_DECK_SIZE)
        .map((card) => card.id);
      setMixedIds(nextIds);
    }
    setShuffleSeed((n) => n + 1);
    setIndex(0);
    setFlipped(false);
    setReviewBanner("");
  }

  function handleResetDeck() {
    const targetIds = cards.map((card) => card.id);
    setStatusMap((prev) => {
      const next = { ...prev };
      for (const id of targetIds) {
        delete next[id];
      }
      return next;
    });
    setIndex(0);
    setFlipped(false);
    setReviewBanner("เริ่มกองนี้ใหม่แล้ว");
  }

  // กดจำได้ -> ไปใบถัดไป และเมื่อวนครบจะกลับมาทบทวนใบที่ยังไม่แน่ใจ
  function handleRate(rating) {
    if (!currentCard || !cards.length) return;

    const nextMap = { ...statusMap, [currentCard.id]: rating };
    setStatusMap(nextMap);
    setFlipped(false);

    if (rating === "unsure") {
      const nextIndex = (index + 1) % cards.length;
      setIndex(nextIndex);
      setReviewBanner("จำใบนี้ไว้ทบทวนต่อ");
      return;
    }

    const unsureIndices = cards
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => nextMap[card.id] !== "known")
      .map(({ idx }) => idx);

    if (!unsureIndices.length) {
      setReviewBanner("จำได้ครบทุกใบในกองนี้แล้ว!");
      return;
    }

    const afterCurrent = unsureIndices.find((idx) => idx > index);
    if (afterCurrent !== undefined) {
      setIndex(afterCurrent);
      setReviewBanner("");
      return;
    }

    const wrappedIndex = unsureIndices[0];
    setIndex(wrappedIndex);
    setReviewBanner("กลับมาทบทวนใบที่ยังไม่แน่ใจ");
  }

  return (
    <div className="min-h-screen bg-[#faf2e4] px-4 py-7 text-[#4a3b2c]">
      <div className="mx-auto max-w-5xl">
        {/* ส่วนหัวแบบเดียวกับภาพตัวอย่าง */}
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ebd7b7] bg-[#f7e5c6] text-[#8c5a2b] shadow-xs">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <rect x="4" y="6" width="13" height="13" rx="2.5" />
                <path d="M8 3.5h10.5A1.5 1.5 0 0 1 20 5v10.5" />
              </svg>
            </div>
            <div>
              <h1 className="text-[28px] font-bold leading-tight tracking-tight text-[#3d3124]">
                แฟลชการ์ด
              </h1>
              <p className="text-sm text-[#7a6855]">
                ค่อย ๆ จำทีละใบ พลิกดูคำตอบได้เลยเมื่อพร้อม
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {deckCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                ✓ จำได้ครบหมวดแล้ว
              </span>
            )}
            <span className="rounded-full border border-[#e6d5b8] bg-[#fffaf0] px-3.5 py-1.5 text-sm font-medium text-[#5f4e3c]">
              จำได้ {knownCount}/{cards.length} ใบ
            </span>
          </div>
        </header>

        {/* แถบเลือกหมวดหมู่และปุ่มสุ่มใหม่ */}
        <div
          className="mb-5 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="หมวดหมู่แฟลชการ์ด"
        >
          {DECKS.map((deck) => {
            const active = deck.id === deckId;
            const mastered = isDeckMastered(deck.id);
            return (
              <button
                key={deck.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectDeck(deck.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  mastered
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : active
                      ? "border-[#e6be8a] bg-[#f6dfbd] text-[#4a3219]"
                      : "border-[#eadcc5] bg-[#fffaf0] text-[#5e4d3b] hover:bg-[#f7ebd7]"
                }`}
              >
                {mastered && <span aria-hidden="true">✓</span>}
                <span>{deck.label}</span>
              </button>
            );
          })}

          {(() => {
            const active = deckId === MIXED_DECK_ID;
            const mastered = isDeckMastered(MIXED_DECK_ID);
            return (
              <button
                key={MIXED_DECK_ID}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectDeck(MIXED_DECK_ID)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  mastered
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : active
                      ? "border-[#e6be8a] bg-[#f6dfbd] text-[#4a3219]"
                      : "border-[#eadcc5] bg-[#fffaf0] text-[#5e4d3b] hover:bg-[#f7ebd7]"
                }`}
              >
                {mastered && <span aria-hidden="true">✓</span>}
                <span>สุ่มรวมทุกเรื่อง</span>
              </button>
            );
          })()}

          <button
            type="button"
            onClick={handleShuffle}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#e5d5bc] bg-[#fffaf0] px-4 py-2 text-sm font-medium text-[#5e4d3b] transition hover:bg-[#f7ebd7]"
          >
            <span aria-hidden="true">⇄</span>
            <span>สุ่มใหม่</span>
          </button>
        </div>

        {/* การ์ดหลักตรงกลาง ขนาดกะทัดรัดตรงกับภาพตัวอย่าง */}
        <section className="mx-auto max-w-[660px] rounded-[28px] border border-[#efe2cc] bg-[#fffcf7] px-6 py-7 shadow-[0_12px_32px_rgba(116,86,52,0.06)] sm:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2 text-center">
            <span className="text-base font-medium text-[#5a4937]">
              จำได้ <strong className="font-bold text-[#3d3124]">{knownCount}</strong>/{cards.length} ใบ
            </span>
            {deckCompleted && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                ✓ จำได้แล้ว
              </span>
            )}
            {reviewBanner && (
              <span className="rounded-full bg-[#fae8cb] px-2.5 py-0.5 text-xs font-medium text-[#7b5328]">
                {reviewBanner}
              </span>
            )}
          </div>

          {currentCard && (
            <div>
              <button
                type="button"
                onClick={() => setFlipped((prev) => !prev)}
                aria-live="polite"
                className={`flex min-h-[290px] w-full flex-col items-center justify-center rounded-[22px] border px-6 py-9 text-center transition ${
                  statusMap[currentCard.id] === "known"
                    ? "border-emerald-200 bg-emerald-50/80"
                    : "border-[#f0dfc2] bg-[#fae3be]"
                }`}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d9ecff] px-3.5 py-1 text-xs font-medium text-[#2f5d8a]">
                  <span aria-hidden="true">↻</span>
                  <span>
                    ใบที่ {index + 1}/{cards.length} ·{" "}
                    {flipped ? "ด้านหลัง (แตะเพื่อกลับ)" : "แตะเพื่อพลิก"}
                  </span>
                </span>

                <p className="mt-3 text-xs font-medium text-[#7a6855]">
                  {currentCard.deckLabel ?? activeDeckLabel} · {currentCard.topic}
                </p>

                <h2 className="mt-3 max-w-xl text-[26px] font-bold leading-snug text-[#3d3124] sm:text-[30px]">
                  {flipped ? currentCard.back : currentCard.front}
                </h2>

                {flipped && (
                  <p className="mt-3 text-xs text-[#6f5d4b]">
                    หัวข้อ: {currentCard.front}
                  </p>
                )}
              </button>

              {/* ปุ่ม 3 อันขนาดเท่ากันเป๊ะ เรียงข้างกัน */}
              <div className="mt-6 grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handleRate("unsure")}
                  className="flex h-12 w-full items-center justify-center rounded-xl border border-[#e6d5b8] bg-[#fffaf2] px-4 text-sm font-medium text-[#5e4d3b] transition hover:bg-[#f7ebd7]"
                >
                  ยังไม่แน่ใจ
                </button>
                <button
                  type="button"
                  onClick={() => handleRate("known")}
                  className={`flex h-12 w-full items-center justify-center rounded-xl border px-4 text-sm font-semibold transition ${
                    statusMap[currentCard.id] === "known"
                      ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                      : "border-[#e4d3b5] bg-[#f8ebd6] text-[#4a3928] hover:bg-[#f2e0c2]"
                  }`}
                >
                  ✓ จำได้
                </button>
                <button
                  type="button"
                  onClick={handleResetDeck}
                  className="flex h-12 w-full items-center justify-center rounded-xl border border-[#e6d5b8] bg-[#fffaf2] px-4 text-sm font-medium text-[#5e4d3b] transition hover:bg-[#f7ebd7]"
                >
                  เริ่มใหม่
                </button>
              </div>
            </div>
          )}
        </section>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#eadcc5]/80 pt-4 text-xs text-[#8a7865]">
          <span>GReady · เตรียมสอบทีละก้าว</span>
        </footer>
      </div>
    </div>
  );
}