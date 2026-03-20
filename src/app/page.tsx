import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TarotFan from "@/components/TarotFan";

export default function Home() {
  return (
    // Головний контейнер тепер просто займає всю ширину
    <div className="min-h-screen bg-[#EAEBD8] flex flex-col items-center overflow-x-hidden relative">
      
      {/* Header тепер може мати свій внутрішній max-w, якщо треба, але сам стоїть вільно */}
      <Header />

      <main className="grow flex flex-col items-center w-full px-4 max-w-4xl text-center relative z-10">

        {/* --- ТЕКСТОВИЙ БЛОК --- */}
        <div className="w-full px-6 md:px-0 text-[#041e41] text-left md:text-center space-y-3 font-body text-lg md:text-xl leading-relaxed relative z-20">

          <p>
            <span className="font-heading block">Pause.</span> 
            Take a moment to settle in.
          </p>

          <p>
            Be present with the wisdom  of your own heart, body, mind, and <br className="" />spirit, in this fertile moment.<br />
          </p>

          <p>
            What is gestating within you? <br className="md:hidden" />Ask for guidance. <br />
            Open to receive. 
          </p>

          <div className="space-y-1">
            <p className="italic font-medium mt-3">Choose a card that calls to you.</p>
          </div>
        </div>

        {/* --- БЛОК З ВІЯЛОМ --- */}
        <div className="w-full ml-1 -mt-6 md:-mt-10 pb-16">
          <TarotFan />
        </div>
      </main>

      {/* Footer тепер буде на всю ширину екрана */}
      <Footer />
      
    </div>
  );
}