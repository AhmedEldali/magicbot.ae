import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send, X, Mic, Volume2 } from "lucide-react";

type Scene = "intro" | "consultation" | "cta";

interface ChatMessage {
  id: number;
  sender: "elyassi" | "user";
  text: string;
  timestamp: Date;
}

interface MagicBubble {
  id: number;
  x: number;
  y: number;
  text: string;
}

export default function Home() {
  const [language, setLanguage] = useState<"en" | "ar">("en");
  const [showLoader, setShowLoader] = useState(true);
  const [currentScene, setCurrentScene] = useState<Scene>("intro");
  const [showContent, setShowContent] = useState(false);
  
  // Video URL configuration - supports CDN hosting
  const defaultVideoFilename = 'grok-video-f23d4101-054a-4bde-9189-c0d25f453d99 (6)_1761376746067.mp4';
  const videoUrl = import.meta.env.VITE_VIDEO_URL 
    ? `${import.meta.env.VITE_VIDEO_URL}/${encodeURIComponent(import.meta.env.VITE_VIDEO_FILENAME || 'elyassi.mp4')}`
    : `/assets/${encodeURIComponent(import.meta.env.VITE_VIDEO_FILENAME || defaultVideoFilename)}`;
  
  // Speech bubble visibility state
  const [showBubble1, setShowBubble1] = useState(false);
  const [showBubble2, setShowBubble2] = useState(false);
  
  // Hybrid bubble system: ambient sparkles (automatic) + cursor-following bubble (interactive)
  const [ambientBubbles, setAmbientBubbles] = useState<MagicBubble[]>([]);
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 }); // Off-screen initially
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  
  // Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  
  // Voice interaction state
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  
  // Background music state
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasIntroNarrated, setHasIntroNarrated] = useState(false);

  useEffect(() => {
    const loaderTimer = setTimeout(() => setShowLoader(false), 3500);
    const contentTimer = setTimeout(() => setShowContent(true), 5500);
    
    return () => {
      clearTimeout(loaderTimer);
      clearTimeout(contentTimer);
    };
  }, []);
  
  // Character narration when intro scene loads
  useEffect(() => {
    if (showContent && currentScene === "intro" && !hasIntroNarrated && synthRef.current) {
      // Wait a bit before narrating
      const narrationTimer = setTimeout(() => {
        const introNarration = language === "en"
          ? "Hi, I'm Elyassi, your guide tour during your journey with Magicbot"
          : "مرحباً، أنا إلياسي، مرشدك في رحلتك مع ماجيك بوت";
        
        speakText(introNarration);
        setHasIntroNarrated(true);
      }, 1000);
      
      return () => clearTimeout(narrationTimer);
    }
  }, [showContent, currentScene, hasIntroNarrated, language]);
  
  // Background music controls
  useEffect(() => {
    // Initialize audio element
    if (typeof window !== 'undefined' && !audioRef.current) {
      audioRef.current = new Audio();
      // You can set the music source here when you upload your background music file
      // audioRef.current.src = '/assets/background-music.mp3';
      audioRef.current.loop = true;
      audioRef.current.volume = 0.3; // 30% volume for background music
    }
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);
  
  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
        setIsMusicPlaying(false);
      } else {
        audioRef.current.play().catch(error => {
          console.warn('Audio playback failed:', error);
        });
        setIsMusicPlaying(true);
      }
    }
  };

  // Speech bubble sequence timing
  useEffect(() => {
    if (!showContent || currentScene !== "intro") return;
    
    // First bubble: appears at 0.5s, fades out at 4s
    const bubble1Show = setTimeout(() => setShowBubble1(true), 500);
    const bubble1Hide = setTimeout(() => setShowBubble1(false), 4000);
    
    // Second bubble: appears at 4.5s, fades out at 8s
    const bubble2Show = setTimeout(() => setShowBubble2(true), 4500);
    const bubble2Hide = setTimeout(() => setShowBubble2(false), 8000);
    
    return () => {
      clearTimeout(bubble1Show);
      clearTimeout(bubble1Hide);
      clearTimeout(bubble2Show);
      clearTimeout(bubble2Hide);
    };
  }, [showContent, currentScene]);

  // Track window size for bubble boundary clamping
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    handleResize(); // Initial size
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Automatic ambient bubble spawning (every 2 seconds, max 20 bubbles)
  useEffect(() => {
    if (showLoader || windowSize.width === 0) return; // Don't spawn during loader
    
    const interval = setInterval(() => {
      setAmbientBubbles((prev) => {
        // Remove bubbles older than 10 seconds for performance
        const now = Date.now();
        const filtered = prev.filter(b => now - b.id < 10000);
        
        // Keep max 20 bubbles
        if (filtered.length >= 20) return filtered;
        
        // Spawn new bubble at random position (avoid edges)
        const newBubble: MagicBubble = {
          id: Date.now(),
          x: 50 + Math.random() * (windowSize.width - 100),
          y: 50 + Math.random() * (windowSize.height * 0.8 - 100),
          text: "✨"
        };
        
        return [...filtered, newBubble];
      });
    }, 2000);
    
    return () => clearInterval(interval);
  }, [showLoader, windowSize.width, windowSize.height]);

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language === "ar" ? "ar" : "en";
  }, [language]);

  const goToNextScene = () => {
    if (currentScene === "intro") {
      setCurrentScene("consultation");
    } else if (currentScene === "consultation") {
      setCurrentScene("cta");
    }
  };

  const goToPreviousScene = () => {
    if (currentScene === "cta") {
      setCurrentScene("consultation");
    } else if (currentScene === "consultation") {
      setCurrentScene("intro");
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === "en" ? "ar" : "en");
  };

  // Chat handlers
  const toggleChat = () => {
    setIsChatOpen(prev => !prev);
  };

  // Escape key to close chat panel
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isChatOpen) {
        setIsChatOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isChatOpen]);

  const handleSendMessage = () => {
    // Sanitize input to prevent XSS
    const sanitizedInput = inputText.trim().replace(/<[^>]*>/g, '');
    if (sanitizedInput === "" || sanitizedInput.length > 500) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now(),
      sender: "user",
      text: sanitizedInput,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMessage]);
    setInputText("");

    // Simulate Elyassi's response with typing indicator
    setIsTyping(true);
    const responseTimer = setTimeout(() => {
      const responseText = language === "en" 
        ? "Thank you for your message! Our team will get back to you shortly."
        : "شكراً لرسالتك! سيتواصل فريقنا معك قريباً.";
      
      const elyassiResponse: ChatMessage = {
        id: Date.now() + 1,
        sender: "elyassi",
        text: responseText,
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, elyassiResponse]);
      setIsTyping(false);
      
      // Automatically speak Elyassi's response
      speakText(responseText);
    }, 1500);

    // Cleanup function stored in ref
    return () => clearTimeout(responseTimer);
  };

  // Auto-scroll to latest message
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isTyping]);

  // Initialize Web Speech API with browser compatibility check
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Check if Speech Synthesis is supported
      synthRef.current = window.speechSynthesis;
      
      // Load voices (some browsers need this to populate the voices list)
      if (synthRef.current) {
        // Chrome loads voices asynchronously
        synthRef.current.onvoiceschanged = () => {
          const voices = synthRef.current?.getVoices();
          console.log(`Loaded ${voices?.length || 0} voices for speech synthesis`);
        };
        // Trigger initial load
        synthRef.current.getVoices();
      }
      
      // Initialize Speech Recognition with fallback
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          recognitionRef.current = new SpeechRecognition();
          recognitionRef.current.continuous = false;
          recognitionRef.current.interimResults = false;
          
          recognitionRef.current.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInputText(transcript);
            setIsListening(false);
          };
          
          recognitionRef.current.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
          };
          
          recognitionRef.current.onend = () => {
            setIsListening(false);
          };
          
          setSpeechSupported(true);
        } catch (error) {
          console.warn('Speech Recognition initialization failed:', error);
          setSpeechSupported(false);
        }
      } else {
        console.warn('Speech Recognition not supported in this browser');
        setSpeechSupported(false);
      }
    }
    
    return () => {
      // Cleanup speech recognition and synthesis on unmount
      try {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
          recognitionRef.current = null;
        }
        if (synthRef.current) {
          synthRef.current.cancel();
        }
      } catch (error) {
        console.error('Cleanup error:', error);
      }
    };
  }, []);

  // Voice handlers
  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.lang = language === "en" ? "en-US" : "ar-SA";
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const speakText = (text: string) => {
    if (synthRef.current && text) {
      // Cancel any ongoing speech
      synthRef.current.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === "en" ? "en-US" : "ar-SA";
      
      // Natural kid-like voice settings
      utterance.rate = 1.0;  // Natural speaking rate
      utterance.pitch = 1.3; // Higher pitch for youthful, kid-like voice
      utterance.volume = 1.0;
      
      // Try to select a more natural/young voice if available
      const voices = synthRef.current.getVoices();
      if (voices.length > 0) {
        // For Arabic, prefer Arabic voices
        // For English, prefer female/young-sounding voices (typically sound more friendly)
        const preferredVoice = voices.find(voice => 
          language === "ar" 
            ? voice.lang.startsWith('ar') 
            : (voice.lang.startsWith('en') && (voice.name.includes('Female') || voice.name.includes('Samantha') || voice.name.includes('Google UK English Female')))
        ) || voices.find(voice => 
          language === "ar" ? voice.lang.startsWith('ar') : voice.lang.startsWith('en')
        );
        
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
      }
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      synthRef.current.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  // Cursor-following bubble: tracks mouse/touch position in real-time
  useEffect(() => {
    if (showLoader) return; // Don't track during loader
    
    const handleMouseMove = (e: MouseEvent) => {
      // Only update if cursor is within viewport bounds
      if (e.clientX >= 0 && e.clientY >= 0 && 
          e.clientX <= window.innerWidth && e.clientY <= window.innerHeight) {
        setCursorPos({ x: e.clientX, y: e.clientY });
      } else {
        // Hide bubble when cursor leaves viewport
        setCursorPos({ x: -100, y: -100 });
      }
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        const touch = e.touches[0];
        if (touch.clientX >= 0 && touch.clientY >= 0 &&
            touch.clientX <= window.innerWidth && touch.clientY <= window.innerHeight) {
          setCursorPos({ x: touch.clientX, y: touch.clientY });
        } else {
          setCursorPos({ x: -100, y: -100 });
        }
      }
    };
    
    const handleMouseLeave = () => {
      // Hide bubble when mouse leaves the window
      setCursorPos({ x: -100, y: -100 });
    };
    
    const handleTouchEnd = () => {
      // Hide bubble when touch ends
      setCursorPos({ x: -100, y: -100 });
    };
    
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchmove", handleTouchMove);
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("touchend", handleTouchEnd);
    
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [showLoader]);

  const messages = {
    en: {
      loading: "Preparing magic...",
      intro: {
        welcome: "Welcome to Magicbot",
        speech: "I am Elyassi, your digital transformation magician. Let's begin your journey."
      },
      consultation: {
        title: "Transform Your Business",
        description: "Unlock the power of digital transformation with Magicbot. We specialize in:",
        services: [
          "AI-Powered Solutions",
          "Cloud Infrastructure",
          "Digital Strategy & Consulting",
          "Custom Software Development"
        ],
        cta: "Discover How We Can Help"
      },
      cta: {
        title: "Ready to Begin Your Journey?",
        description: "Let's discuss how we can transform your business together.",
        whatsapp: "Chat on WhatsApp",
        back: "Go Back"
      },
      next: "Continue",
      back: "Back",
      chat: {
        title: "Chat with Elyassi",
        placeholder: "Type your message...",
        send: "Send",
        typing: "Elyassi is typing..."
      }
    },
    ar: {
      loading: "...جاري تحضير السحر",
      intro: {
        welcome: "مرحباً بك في ماجيك بوت",
        speech: "أنا إلياسي، ساحرك الرقمي لرحلة التحول. لنبدأ الرحلة."
      },
      consultation: {
        title: "حوّل أعمالك",
        description: "اكتشف قوة التحول الرقمي مع ماجيك بوت. نحن متخصصون في:",
        services: [
          "حلول الذكاء الاصطناعي",
          "البنية التحتية السحابية",
          "الاستراتيجية الرقمية والاستشارات",
          "تطوير البرمجيات المخصصة"
        ],
        cta: "اكتشف كيف يمكننا المساعدة"
      },
      cta: {
        title: "هل أنت مستعد لبدء رحلتك؟",
        description: "دعنا نناقش كيف يمكننا تحويل عملك معًا.",
        whatsapp: "تواصل عبر واتساب",
        back: "رجوع"
      },
      next: "متابعة",
      back: "رجوع",
      chat: {
        title: "تحدث مع إلياسي",
        placeholder: "...اكتب رسالتك",
        send: "إرسال",
        typing: "...إلياسي يكتب"
      }
    }
  };

  // Generate particle positions
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 2,
    duration: Math.random() * 3 + 2,
    delay: Math.random() * 2
  }));

  return (
    <div 
      className="relative w-screen h-screen bg-black overflow-hidden flex flex-col items-center justify-center"
    >
      {/* Magical Intro Loader */}
      <AnimatePresence>
        {showLoader && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black"
            data-testid="loader-container"
          >
            {/* Magic Particles */}
            {particles.map((particle) => (
              <motion.div
                key={particle.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0.8, 1, 0],
                  scale: [0, 1, 1.2, 1, 0],
                  y: [-20, -40, -60, -80, -100]
                }}
                transition={{
                  duration: particle.duration,
                  delay: particle.delay,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute rounded-full bg-white"
                style={{
                  left: `${particle.x}%`,
                  top: `${particle.y}%`,
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                  boxShadow: "0 0 10px rgba(255, 255, 255, 0.8), 0 0 20px rgba(255, 255, 255, 0.4)"
                }}
                data-testid={`particle-${particle.id}`}
              />
            ))}

            {/* Loading Text */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 1 }}
              className={`text-white text-2xl md:text-3xl font-light tracking-widest ${
                language === "ar" ? "font-arabic" : ""
              }`}
              dir={language === "ar" ? "rtl" : "ltr"}
              data-testid="text-loading"
            >
              {messages[language].loading}
            </motion.div>

            {/* Pulsing glow effect */}
            <motion.div
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute w-64 h-64 rounded-full bg-white/10 blur-3xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Language Toggle Button */}
      <Button
        onClick={toggleLanguage}
        variant="outline"
        size="sm"
        className="absolute top-5 right-5 z-50 rounded-full pointer-events-auto"
        data-testid="button-language-toggle"
      >
        {language === "en" ? "AR" : "EN"}
      </Button>
      
      {/* Music Toggle Button */}
      <Button
        onClick={toggleMusic}
        variant="outline"
        size="sm"
        className="absolute top-5 right-20 z-50 rounded-full pointer-events-auto"
        data-testid="button-music-toggle"
      >
        <Volume2 className={`w-4 h-4 ${isMusicPlaying ? 'animate-pulse' : ''}`} />
      </Button>

      {/* Elyassi Video Container - Maximum Width, Slightly Reduced Height */}
      <div className="absolute inset-0 flex items-center justify-center">
        <video
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
          className="w-full max-h-[95vh] object-contain transition-all duration-300"
          data-testid="video-elyassi"
        >
          <source src={videoUrl} type="video/mp4" />
          <source src={videoUrl.replace('.mp4', '.webm')} type="video/webm" />
          Your browser does not support the video tag.
        </video>
      </div>

      {/* Ambient Bubbles (automatic spawning) - z-20 */}
      <AnimatePresence>
        {ambientBubbles.map((bubble) => (
          <motion.div
            key={bubble.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute text-white bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full select-none pointer-events-none z-20 animate-float"
            style={{ 
              left: bubble.x, 
              top: bubble.y, 
              transform: 'translate(-50%, -50%)'
            }}
            data-testid={`ambient-bubble-${bubble.id}`}
          >
            <span>{bubble.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Cursor-Following Bubble (interactive, persistent) - z-30 */}
      {!showLoader && cursorPos.x >= 0 && cursorPos.y >= 0 && (
        <motion.div
          className="absolute text-white bg-gradient-to-r from-purple-500/20 to-blue-500/20 backdrop-blur-md px-4 py-2 rounded-full select-none pointer-events-none z-30 font-semibold shadow-lg animate-pulse"
          style={{ 
            left: cursorPos.x, 
            top: cursorPos.y, 
            transform: 'translate(-50%, -50%)'
          }}
          animate={{ 
            scale: [1, 1.1, 1], 
            opacity: [0.85, 1, 0.85] 
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 2,
            ease: "easeInOut"
          }}
          data-testid="cursor-following-bubble"
        >
          <span className={language === "ar" ? "font-arabic" : ""}>
            {language === "en" ? "✨ Magicbot ✨" : "✨ ماجيك بوت ✨"}
          </span>
        </motion.div>
      )}

      {/* Speech Bubbles Around Character - Intro Scene */}
      <AnimatePresence>
        {showBubble1 && currentScene === "intro" && (
          <motion.div
            key="bubble1"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            transition={{ duration: 0.8, type: "spring", damping: 20 }}
            className={`absolute top-1/4 ${language === "ar" ? "right-8 md:right-20" : "left-8 md:left-20"} z-20 max-w-xs md:max-w-md`}
            data-testid="speech-bubble-welcome"
          >
            <div className={`bg-black/70 backdrop-blur-md rounded-2xl px-6 py-4 shadow-2xl border border-white/20 ${
              language === "ar" ? "font-arabic text-right" : ""
            }`}>
              <p className="text-white text-lg md:text-xl font-medium" dir={language === "ar" ? "rtl" : "ltr"}>
                {messages[language].intro.welcome}
              </p>
              {/* Speech bubble tail */}
              <div className={`absolute -bottom-3 ${language === "ar" ? "right-8" : "left-8"} w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[15px] border-t-black/70`} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBubble2 && currentScene === "intro" && (
          <motion.div
            key="bubble2"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            transition={{ duration: 0.8, type: "spring", damping: 20 }}
            className={`absolute top-1/2 ${language === "ar" ? "left-8 md:left-20" : "right-8 md:right-20"} z-20 max-w-xs md:max-w-md`}
            data-testid="speech-bubble-intro"
          >
            <div className={`bg-black/70 backdrop-blur-md rounded-2xl px-6 py-4 shadow-2xl border border-white/20 ${
              language === "ar" ? "font-arabic text-right" : ""
            }`}>
              <p className="text-white text-base md:text-lg" dir={language === "ar" ? "rtl" : "ltr"}>
                {messages[language].intro.speech}
              </p>
              {/* Speech bubble tail */}
              <div className={`absolute -bottom-3 ${language === "ar" ? "left-8" : "right-8"} w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[15px] border-t-black/70`} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Overlay - Above video layer */}
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-12 md:pb-20 pb-safe z-10">
        <AnimatePresence mode="wait">
          {showContent && currentScene === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center gap-6 px-6 max-w-3xl pointer-events-none"
              data-testid="scene-intro"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 8.5, duration: 1 }}
                className="pointer-events-auto"
              >
                <Button
                  onClick={goToNextScene}
                  variant="default"
                  size="lg"
                  className="rounded-full"
                  data-testid="button-next-scene"
                >
                  {messages[language].next}
                </Button>
              </motion.div>
            </motion.div>
          )}

          {showContent && currentScene === "consultation" && (
            <motion.div
              key="consultation"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center gap-6 px-6 max-w-4xl"
              data-testid="scene-consultation"
            >
              <h2
                className={`text-white text-3xl md:text-4xl lg:text-5xl font-light tracking-wide ${
                  language === "ar" ? "font-arabic text-right" : "text-center"
                }`}
                dir={language === "ar" ? "rtl" : "ltr"}
                data-testid="text-consultation-title"
              >
                {messages[language].consultation.title}
              </h2>

              <p
                className={`text-white text-lg md:text-xl ${
                  language === "ar" ? "font-arabic text-right" : "text-center"
                }`}
                dir={language === "ar" ? "rtl" : "ltr"}
              >
                {messages[language].consultation.description}
              </p>

              <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl ${
                language === "ar" ? "text-right" : "text-left"
              }`}
                dir={language === "ar" ? "rtl" : "ltr"}
              >
                {messages[language].consultation.services.map((service, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="text-white text-base md:text-lg bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20"
                    data-testid={`service-${index}`}
                  >
                    <span className={language === "ar" ? "font-arabic" : ""}>
                      {service}
                    </span>
                  </motion.div>
                ))}
              </div>

              <div className="flex gap-4 mt-4">
                <Button
                  onClick={goToPreviousScene}
                  variant="outline"
                  size="lg"
                  className="rounded-full"
                  data-testid="button-back-scene"
                >
                  {messages[language].back}
                </Button>
                <Button
                  onClick={goToNextScene}
                  variant="default"
                  size="lg"
                  className="rounded-full"
                  data-testid="button-next-scene"
                >
                  {messages[language].consultation.cta}
                </Button>
              </div>
            </motion.div>
          )}

          {showContent && currentScene === "cta" && (
            <motion.div
              key="cta"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center gap-6 px-6 max-w-3xl"
              data-testid="scene-cta"
            >
              <h2
                className={`text-white text-3xl md:text-4xl lg:text-5xl font-light tracking-wide ${
                  language === "ar" ? "font-arabic text-right" : "text-center"
                }`}
                dir={language === "ar" ? "rtl" : "ltr"}
                data-testid="text-cta-title"
              >
                {messages[language].cta.title}
              </h2>

              <p
                className={`text-white text-lg md:text-xl ${
                  language === "ar" ? "font-arabic text-right" : "text-center"
                }`}
                dir={language === "ar" ? "rtl" : "ltr"}
              >
                {messages[language].cta.description}
              </p>

              <div className="flex flex-col md:flex-row gap-4 mt-4">
                <Button
                  onClick={goToPreviousScene}
                  variant="outline"
                  size="lg"
                  className="rounded-full"
                  data-testid="button-back-scene"
                >
                  {messages[language].cta.back}
                </Button>
                <Button
                  onClick={() => window.open("https://wa.me/971503180618", "_blank")}
                  variant="default"
                  size="lg"
                  className="rounded-full"
                  data-testid="button-whatsapp"
                >
                  {messages[language].cta.whatsapp}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Chat System */}
      <AnimatePresence>
        {!showLoader && (
          <>
            {/* Chat Panel */}
            <AnimatePresence>
              {isChatOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 100, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 100, scale: 0.8 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className={`fixed ${language === "ar" ? "left-4 md:left-6" : "right-4 md:right-6"} bottom-24 w-80 md:w-96 h-[500px] bg-black/90 backdrop-blur-lg border border-white/20 rounded-2xl shadow-2xl flex flex-col z-40`}
                  data-testid="chat-panel"
                >
                  {/* Chat Header */}
                  <div className="flex items-center justify-between p-4 border-b border-white/20">
                    <h3 className={`text-white text-lg font-light ${language === "ar" ? "font-arabic" : ""}`}>
                      {messages[language].chat.title}
                    </h3>
                    <Button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsChatOpen(false);
                      }}
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full flex-shrink-0 hover:bg-white/10"
                      data-testid="button-close-chat"
                    >
                      <X className="h-4 w-4 text-white" />
                    </Button>
                  </div>

                  {/* Messages Container */}
                  <div
                    ref={chatScrollRef}
                    className="flex-1 overflow-y-auto p-4 space-y-3"
                    data-testid="chat-messages"
                  >
                    {chatMessages.length === 0 && (
                      <div className="flex items-center justify-center h-full">
                        <p className={`text-white/60 text-sm ${language === "ar" ? "font-arabic text-right" : "text-center"}`}>
                          {language === "en" 
                            ? "Start a conversation with Elyassi"
                            : "ابدأ محادثة مع إلياسي"}
                        </p>
                      </div>
                    )}

                    {chatMessages.map((msg) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.sender === "user" 
                          ? (language === "ar" ? "justify-start" : "justify-end")
                          : (language === "ar" ? "justify-end" : "justify-start")
                        }`}
                        data-testid={`message-${msg.sender}-${msg.id}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                            msg.sender === "elyassi"
                              ? "bg-purple-600/80 text-white"
                              : "bg-white/20 text-white"
                          }`}
                          dir={language === "ar" ? "rtl" : "ltr"}
                        >
                          <p className={`text-sm ${language === "ar" ? "font-arabic text-right" : ""}`}>
                            {msg.text}
                          </p>
                        </div>
                      </motion.div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${language === "ar" ? "justify-end" : "justify-start"}`}
                        data-testid="typing-indicator"
                      >
                        <div className="bg-purple-600/80 text-white rounded-2xl px-4 py-2">
                          <p className={`text-sm ${language === "ar" ? "font-arabic text-right" : ""}`}>
                            {messages[language].chat.typing}
                          </p>
                          <div className="flex gap-1 mt-1">
                            <motion.div
                              className="w-2 h-2 bg-white rounded-full"
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                            />
                            <motion.div
                              className="w-2 h-2 bg-white rounded-full"
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                            />
                            <motion.div
                              className="w-2 h-2 bg-white rounded-full"
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Input Area */}
                  <div className="p-4 border-t border-white/20">
                    <div className="flex gap-2">
                      {/* Voice Input Button */}
                      <Button
                        onClick={isListening ? stopListening : startListening}
                        variant={isListening ? "default" : "outline"}
                        size="icon"
                        className={`rounded-full ${
                          isListening 
                            ? "bg-red-600 hover:bg-red-700 animate-pulse" 
                            : "border-white/20"
                        }`}
                        data-testid="button-voice-input"
                        title={isListening 
                          ? (language === "en" ? "Stop listening" : "إيقاف الاستماع")
                          : (language === "en" ? "Start voice input" : "بدء الإدخال الصوتي")
                        }
                      >
                        <Mic className={`h-4 w-4 ${isListening ? "text-white" : ""}`} />
                      </Button>

                      <Input
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                        placeholder={isListening 
                          ? (language === "en" ? "Listening..." : "...جاري الاستماع")
                          : messages[language].chat.placeholder
                        }
                        className={`flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/40 ${
                          language === "ar" ? "font-arabic text-right" : ""
                        }`}
                        dir={language === "ar" ? "rtl" : "ltr"}
                        data-testid="input-chat-message"
                      />

                      {/* Volume/Speaking Indicator */}
                      <Button
                        onClick={isSpeaking ? stopSpeaking : undefined}
                        variant="outline"
                        size="icon"
                        className={`rounded-full border-white/20 ${
                          isSpeaking ? "bg-purple-600/50 animate-pulse" : "opacity-50"
                        }`}
                        data-testid="button-volume-indicator"
                        title={isSpeaking 
                          ? (language === "en" ? "Speaking..." : "...يتحدث")
                          : (language === "en" ? "Voice response" : "استجابة صوتية")
                        }
                        disabled={!isSpeaking}
                      >
                        <Volume2 className={`h-4 w-4 ${isSpeaking ? "text-white" : ""}`} />
                      </Button>

                      <Button
                        onClick={handleSendMessage}
                        variant="default"
                        size="icon"
                        className="rounded-full bg-purple-600 hover:bg-purple-700"
                        data-testid="button-send-message"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Floating Chat Button */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 6, type: "spring", damping: 15 }}
              className={`fixed ${language === "ar" ? "left-4 md:left-6" : "right-4 md:right-6"} bottom-6 z-40`}
            >
              <Button
                onClick={toggleChat}
                size="icon"
                className="h-16 w-16 rounded-full bg-purple-600 hover:bg-purple-700 shadow-2xl"
                data-testid="button-chat-toggle"
              >
                <MessageCircle className="h-6 w-6 text-white" />
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
