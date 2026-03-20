"use client";

import { motion, AnimatePresence } from "framer-motion"; 
import Image from "next/image";
import { useState, useEffect } from "react";

import { tarotDeck } from "@/data/card"; 
import { TarotCard } from "@/types"; 
import CardModal from "./Card.Modal";

const DESKTOP_CONFIG = { 
  cardWidth: 140, 
  cardHeight: 225, 
  radius: 700,      // Збільшено з 420: чим більше число, тим пологіша дуга
  arcAngle: 100,      // Зменшено з 150: робить віяло "зібраним" зверху, а не півколом
  displayCount: 24, 
  yOffset: -100,     // Компенсація великого радіусу, щоб карти піднялися вище
  containerHeight: "h-[400px]", 
  marginTop: "mt-16 mb-20" 
};

const TABLET_CONFIG = { 
  cardWidth: 120, 
  cardHeight: 195, 
  radius: 600, 
  arcAngle: 70, 
  displayCount: 24, 
  yOffset: -40, 
  containerHeight: "h-[350px]", 
  marginTop: "mt-14 mb-16" 
};

const MOBILE_CONFIG = {
  cardWidth: 70,
  cardHeight: 114,
  radius: 190,
  arcAngle: 140,
  displayCount: 18,
  yOffset: 20,
  containerHeight: "h-[220px]",
  marginTop: "mt-[-20px] mb-10"
};

type DeviceType = 'mobile' | 'tablet' | 'desktop';

export default function TarotFan() {
  const [mounted, setMounted] = useState(false);
  const [deviceType, setDeviceType] = useState<DeviceType>('desktop');
  const [selectedCard, setSelectedCard] = useState<TarotCard | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fanCards, setFanCards] = useState<TarotCard[]>([]);
  const [preloadCard, setPreloadCard] = useState<TarotCard | null>(null);
  const [clickedCardId, setClickedCardId] = useState<string | number | null>(null);

  const handleCloseModal = () => {
  setIsModalOpen(false);
  setSelectedCard(null); // опціонально (краще очистити)
  shuffleCards(); // 🔥 ось тут магія
};

  const shuffleCards = () => {
  const shuffled = [...tarotDeck].sort(() => 0.5 - Math.random());
  setFanCards(shuffled.slice(0, 25));
};

  useEffect(() => {
    // 1. Визначаємо тип пристрою
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) setDeviceType('mobile');
      else if (width >= 768 && width < 1024) setDeviceType('tablet');
      else setDeviceType('desktop');
    };

    // 2. Перемішуємо карти тільки на клієнті, щоб уникнути Hydration Mismatch
    const shuffled = [...tarotDeck].sort(() => 0.5 - Math.random());
    setFanCards(shuffled.slice(0, 25));

    handleResize();
    window.addEventListener("resize", handleResize);
    
    // 3. Дозволяємо рендер контенту
    setMounted(true);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const config = deviceType === 'mobile' ? MOBILE_CONFIG : deviceType === 'tablet' ? TABLET_CONFIG : DESKTOP_CONFIG;
  const displayIndices = Array.from({ length: config.displayCount }, (_, i) => i);
  const startAngle = -config.arcAngle / 2;
  const angleStep = config.arcAngle / (config.displayCount - 1);

  const handleCardClick = (card: TarotCard) => {
    setClickedCardId(card.id); 
    setSelectedCard(card);
    setIsModalOpen(true);
    setTimeout(() => setClickedCardId(null), 500);
  };

  const handleMouseEnter = (card: TarotCard) => {
    setPreloadCard(card);
  };

  // Повертаємо порожній блок з висотою десктопного контейнера, поки клієнт не готовий
  if (!mounted) {
    return <div className="h-[360px] w-full mt-8 mb-20" />;
  }

  return (
    <>
      <div 
        className={`relative w-full flex justify-center items-end overflow z-10 transition-all duration-500
        ${config.containerHeight} ${config.marginTop}`}
      >
        <div className="relative w-1 h-1"> 
          {displayIndices.map((index) => {
            const rotate = startAngle + index * angleStep;
            const cardData = fanCards[index];
            if (!cardData) return null;

            const isTargeted = clickedCardId === cardData.id;

            return (
              <motion.div
                key={`${cardData.id}-${index}`}
                className="absolute cursor-pointer shadow-xl rounded-lg"
                style={{
                  width: `${config.cardWidth}px`,
                  height: `${config.cardHeight}px`,
                  left: `-${config.cardWidth / 2}px`, 
                  top: `-${config.cardHeight + 40 - config.yOffset}px`, 
                  transformOrigin: `50% ${config.radius}px`,
                  rotate: rotate,
                  zIndex: index, 
                }}
                animate={{ 
                  rotate: rotate, 
                  opacity: 1, 
                  y: isTargeted ? (deviceType === 'mobile' ? -25 : -15) : 0, 
                  scale: isTargeted ? 1.05 : 1 
                }}
                whileHover={{
                  y: deviceType === 'mobile' ? -5 : -15, 
                  scale: 1.05, 
                  transition: { type: "spring", stiffness: 400, damping: 40 },
                }}
                onClick={() => handleCardClick(cardData)}
                onMouseEnter={() => handleMouseEnter(cardData)}
                initial={{ rotate: 0, opacity: 0, y: config.radius }} 
                transition={{ duration: 1, delay: index * 0.015, type: "spring", stiffness: 50 }}
              >
                <div className="relative w-full h-full rounded-lg overflow-hidden border border-white/20 bg-[#2a1d17]">
                  <Image
                    src="/images/RearCardSide.webp"
                    alt="Tarot Back"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 80px, (max-width: 1024px) 130px, 150px"
                    priority={index < 10}
                  />
                  <div className="absolute inset-0 bg-black/10 pointer-events-none" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="fixed bottom-0 right-0 w-0 h-0 overflow-hidden opacity-0 pointer-events-none">
        {preloadCard && (
          <Image src={preloadCard.imageSrc} alt="preload" width={320} height={500} priority={true} />
        )}
      </div>

      <CardModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        card={selectedCard} 
      />
    </>
  );
}