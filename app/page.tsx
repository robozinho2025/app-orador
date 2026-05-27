"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { AudioToText } from "@/components/audio-to-text";
import { TextToAudio } from "@/components/text-to-audio";
import { NewSpeech } from "@/components/new-speech";
import { Library } from "@/components/library";
import { ReadMode } from "@/components/read-mode";
import { Toast } from "@/components/toast";
import { useStore } from "@/lib/store";

type PageType = "audio-to-text" | "text-to-audio" | "new-speech" | "library";

const pageMeta: Record<PageType, { title: string; meta: string }> = {
  "audio-to-text": { title: "Áudio para Texto", meta: "Fale para transcrever em tempo real" },
  "text-to-audio": { title: "Texto para Áudio", meta: "Converta qualquer texto em voz" },
  "new-speech": { title: "Novo Discurso", meta: "Escreva e prepare seu treino" },
  "library": { title: "Biblioteca", meta: "Todos os seus discursos salvos" },
};

export default function Home() {
  const [currentPage, setCurrentPage] = useState<PageType>("audio-to-text");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { speeches, loadFromStorage, readModeOpen } = useStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  const handlePageChange = (page: PageType) => {
    setCurrentPage(page);
    setSidebarOpen(false);
  };

  return (
    <>
      <Toast />
      
      {readModeOpen && <ReadMode />}

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] min-h-screen">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        
        <Sidebar
          currentPage={currentPage}
          onPageChange={handlePageChange}
          speechCount={speeches.length}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex flex-col min-h-screen">
          <Topbar
            title={pageMeta[currentPage].title}
            meta={pageMeta[currentPage].meta}
            onMenuClick={() => setSidebarOpen(true)}
          />

          <div className="flex-1 p-4 sm:p-6 lg:p-7">
            {currentPage === "audio-to-text" && <AudioToText />}
            {currentPage === "text-to-audio" && <TextToAudio />}
            {currentPage === "new-speech" && <NewSpeech />}
            {currentPage === "library" && <Library onOpenSpeech={() => setCurrentPage("new-speech")} />}
          </div>
        </main>
      </div>
    </>
  );
}
