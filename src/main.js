import React from "react";
import { createRoot } from "react-dom/client";
import { BookOpen, ChartColumn, Flag, SquarePen, Trophy } from "lucide-react";
import MissionsPage from "../MissionsPage.js";
import ResultsPage from "../ResultsPage.js";
import RankPage from "../RankPage.js";
import { readResults } from "./results.js";
import "./style.css";

const pages = {
  practice: { name: "ฝึกทำ", icon: SquarePen },
  results: { name: "ผลคะแนน", icon: ChartColumn },
  rank: { name: "อันดับ", icon: Trophy },
  missions: { name: "ภารกิจ", icon: Flag },
};
const selected = new URLSearchParams(location.search).get("page");
const page = Object.hasOwn(pages, selected) ? selected : "missions";
const { name, icon: Icon } = pages[page];
document.title = name + " | GReady";

function App() {
  React.useEffect(() => {
    if (page === "practice") import("./practice.js");
  }, []);
  const { latest, xp } = readResults();
  const heading = page === "rank" ? "อันดับนักเตรียมสอบ" : name;
  return (
    <div className="gr-app">
      <header className="border-b border-[var(--line)] bg-[var(--paper)]">
        <div className="gr-wrap flex flex-wrap items-center justify-between gap-3 py-3">
          <a className="gr-brand" href="./">
            <BookOpen size={40} className="rounded-xl bg-[var(--blue)] p-2 text-white"/>
            <span>G<span className="text-[var(--gold)]">Ready</span></span>
          </a>
          <nav aria-label="เมนูหลัก" className="flex flex-wrap gap-1">
            {Object.entries(pages).map(([id, { name, icon: MenuIcon }]) => (
              <a key={id} href={"?page=" + id} aria-current={page === id ? "page" : undefined}>
                <MenuIcon size={16}/> {name}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <div className="gr-wrap py-6">
        {(page === "results" || page === "rank") && (
          <div className="mb-6 flex items-center gap-4">
            <span className="gr-icon"><Icon/></span>
            <div>
              <h1 className="text-[1.75rem] font-bold">{heading}</h1>
              <p className="text-[var(--muted)]">
                {page === "rank" ? "ทุกข้อที่ลองทำคือก้าวเล็ก ๆ สู่ตำแหน่งใหม่" :
                  "เก็บความก้าวหน้าไว้ดู แล้วค่อย ๆ ปรับไปทีละหัวข้อ"}
              </p>
            </div>
          </div>
        )}
        {page === "missions" && <MissionsPage/>}
        {page === "results" && <ResultsPage attempt={latest}/>}
        {page === "rank" && <RankPage xp={xp}/>}
        {page === "practice" && <main id="practice" className="gr-practice"/>}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App/>);
