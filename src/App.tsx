/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Clock, 
  AlertCircle, 
  Navigation, 
  RotateCcw,
  ExternalLink,
  Moon,
  Sun,
  Bell,
  ChevronRight,
  Info,
  Calendar,
  Home,
  Link as LinkIcon,
  Phone,
  MessageCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, subMinutes, isBefore, setHours, setMinutes } from 'date-fns';
import { cn } from './lib/utils';

// Constants
const DEFAULT_DESTINATION = "한림대학교 학생생활관 8관";
const DEFAULT_ORIGIN = "경기대학교 서울캠퍼스";
const PORTAL_URL = "https://portal.hallym.ac.kr/por/mn";
const KAKAO_CHAT_URL = "https://open.kakao.com/o/gKtIae5c";

type Tab = 'home' | 'links' | 'emergency';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [origin, setOrigin] = useState(DEFAULT_ORIGIN);
  const [destination, setDestination] = useState(DEFAULT_DESTINATION);
  const [showRouteSettings, setShowRouteSettings] = useState(false);
  const [travelHours, setTravelHours] = useState<number>(0);
  const [travelMinutes, setTravelMinutes] = useState<number | "">("");
  const [bufferMinutes, setBufferMinutes] = useState(15);
  const [curfewTime, setCurfewTime] = useState("00:00");
  const [departureTime, setDepartureTime] = useState<string | null>(null);
  const [departureDate, setDepartureDate] = useState<Date | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showStayOutReminder, setShowStayOutReminder] = useState(false);
  const [weatherDelay, setWeatherDelay] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isNight, setIsNight] = useState(false);
  const [countdown, setCountdown] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Mouse tracking for interaction
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Real-time clock and day/night check
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      setIsNight(now.getHours() >= 18 || now.getHours() < 6);

      if (departureDate) {
        const diff = departureDate.getTime() - now.getTime();
        if (diff > 0) {
          const h = Math.floor(diff / 3600000);
          const m = Math.floor((diff % 3600000) / 60000);
          const s = Math.floor((diff % 60000) / 1000);
          setCountdown(`${h > 0 ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
        } else {
          setCountdown("00:00:00");
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [departureDate]);

  const calculateDeparture = () => {
    const totalTravelMins = (travelHours * 60) + (Number(travelMinutes) || 0);
    if (totalTravelMins <= 0) return;

    setIsCalculating(true);
    
    setTimeout(() => {
      let totalMinutesNeeded = totalTravelMins + bufferMinutes;
      if (weatherDelay) totalMinutesNeeded += 15;

      const [hours, minutes] = curfewTime.split(':').map(Number);
      const now = new Date();
      const curfewDate = new Date();
      
      if (hours < 6) {
        curfewDate.setHours(hours + 24, minutes, 0, 0);
      } else {
        curfewDate.setHours(hours, minutes, 0, 0);
      }
      
      const depDate = subMinutes(curfewDate, totalMinutesNeeded);
      setDepartureDate(depDate);
      setDepartureTime(format(depDate, 'HH:mm'));

      const stayOutDeadline = setMinutes(setHours(new Date(), 23), 30);
      if (isBefore(depDate, now) || isBefore(stayOutDeadline, now)) {
        setShowStayOutReminder(true);
      } else {
        setShowStayOutReminder(false);
      }

      setIsCalculating(false);
    }, 600);
  };

  const openKakaoMaps = () => {
    const url = `https://map.kakao.com/?sName=${encodeURIComponent(origin)}&eName=${encodeURIComponent(destination)}`;
    window.open(url, '_blank');
  };

  return (
    <div className={cn(
      "fixed inset-0 font-sans selection:bg-sky-100 transition-colors duration-1000 overflow-hidden flex flex-col",
      isNight ? "bg-[#0F172A] text-slate-200" : "bg-[#F8FAFC] text-slate-800"
    )}>
      {/* Subtle Background Gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className={cn(
          "absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full blur-[120px] opacity-20 transition-colors duration-1000",
          isNight ? "bg-indigo-500" : "bg-sky-400"
        )} />
        <div className={cn(
          "absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full blur-[120px] opacity-20 transition-colors duration-1000",
          isNight ? "bg-purple-500" : "bg-blue-300"
        )} />
      </div>

      {/* App Header */}
      <header className={cn(
        "relative z-20 px-6 pt-8 pb-4 flex items-center justify-between backdrop-blur-sm",
        isNight ? "bg-[#0F172A]/50" : "bg-[#F8FAFC]/50"
      )}>
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-sky-500 font-bold tracking-wider uppercase text-[10px]">
            <div className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
            Hallym Keeper
          </div>
          <h1 className="text-2xl font-black tracking-tight">통금 지킴이</h1>
        </div>
        
        <div className={cn(
          "px-4 py-2 rounded-2xl border transition-colors flex flex-col items-end",
          isNight ? "bg-slate-900/50 border-slate-800" : "bg-white/50 border-slate-200"
        )}>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            {isNight ? <Moon size={10} /> : <Sun size={10} />} {format(currentTime, 'HH:mm')}
          </div>
          <div className="text-lg font-mono font-medium tracking-tighter leading-none mt-0.5">
            <span className="opacity-30 text-xs mr-1">SEC</span>{format(currentTime, 'ss')}
          </div>
        </div>
      </header>

      {/* Main Content Area with Transitions */}
      <main className="flex-1 relative z-10 overflow-y-auto overflow-x-hidden px-6 pb-24 pt-4">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="space-y-6"
            >
              {/* Calculator Card */}
              <section className={cn(
                "p-6 rounded-[32px] border shadow-sm transition-colors",
                isNight ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
              )}>
                <div className="space-y-5">
                  {/* Route Settings Toggle */}
                  <button 
                    onClick={() => setShowRouteSettings(!showRouteSettings)}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors",
                      isNight ? "bg-slate-800 text-slate-400 hover:text-slate-200" : "bg-slate-50 text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <MapPin size={12} /> 경로 설정 (선택 사항)
                    </div>
                    <ChevronRight size={12} className={cn("transition-transform", showRouteSettings && "rotate-90")} />
                  </button>

                  <AnimatePresence>
                    {showRouteSettings && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden space-y-4"
                      >
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">출발지</label>
                          <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                              type="text" 
                              value={origin}
                              onChange={(e) => setOrigin(e.target.value)}
                              className={cn(
                                "w-full pl-11 pr-4 py-3 rounded-2xl border transition-all text-sm font-medium outline-none",
                                isNight ? "bg-slate-800 border-slate-700 focus:border-sky-500" : "bg-slate-50 border-slate-100 focus:border-sky-500 focus:bg-white"
                              )}
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">목적지</label>
                          <div className="relative">
                            <Navigation className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                              type="text" 
                              value={destination}
                              onChange={(e) => setDestination(e.target.value)}
                              className={cn(
                                "w-full pl-11 pr-4 py-3 rounded-2xl border transition-all text-sm font-medium outline-none",
                                isNight ? "bg-slate-800 border-slate-700 focus:border-sky-500" : "bg-slate-50 border-slate-100 focus:border-sky-500 focus:bg-white"
                              )}
                            />
                          </div>
                        </div>

                        <button 
                          onClick={openKakaoMaps}
                          className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#FEE500] text-[#1A1A1C] font-bold text-xs active:scale-95 transition-all"
                        >
                          카카오맵에서 경로 확인
                          <ExternalLink size={14} />
                        </button>
                        <div className="h-px bg-slate-200/10 mx-2" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">통금 시간</label>
                      <input 
                        type="time" 
                        value={curfewTime}
                        onChange={(e) => setCurfewTime(e.target.value)}
                        className={cn(
                          "w-full px-4 py-3.5 rounded-2xl border transition-all text-sm font-medium outline-none",
                          isNight ? "bg-slate-800 border-slate-700 focus:border-sky-500" : "bg-slate-50 border-slate-100 focus:border-sky-500 focus:bg-white"
                        )}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">여유 시간</label>
                      <select 
                        value={bufferMinutes}
                        onChange={(e) => setBufferMinutes(Number(e.target.value))}
                        className={cn(
                          "w-full px-4 py-3.5 rounded-2xl border transition-all text-sm font-medium outline-none appearance-none",
                          isNight ? "bg-slate-800 border-slate-700 focus:border-sky-500" : "bg-slate-50 border-slate-100 focus:border-sky-500 focus:bg-white"
                        )}
                      >
                        <option value={5}>5분</option>
                        <option value={10}>10분</option>
                        <option value={15}>15분</option>
                        <option value={30}>30분</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">소요 시간</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                          type="number" 
                          value={travelHours}
                          onChange={(e) => setTravelHours(e.target.value === "" ? 0 : Number(e.target.value))}
                          className={cn(
                            "w-full pl-11 pr-10 py-3.5 rounded-2xl border transition-all text-sm font-medium outline-none",
                            isNight ? "bg-slate-800 border-slate-700 focus:border-sky-500" : "bg-slate-50 border-slate-100 focus:border-sky-500 focus:bg-white"
                          )}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">H</span>
                      </div>
                      <div className="relative">
                        <input 
                          type="number" 
                          value={travelMinutes}
                          onChange={(e) => setTravelMinutes(e.target.value === "" ? "" : Number(e.target.value))}
                          className={cn(
                            "w-full px-4 pr-10 py-3.5 rounded-2xl border transition-all text-sm font-medium outline-none",
                            isNight ? "bg-slate-800 border-slate-700 focus:border-sky-500" : "bg-slate-50 border-slate-100 focus:border-sky-500 focus:bg-white"
                          )}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">M</span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setWeatherDelay(!weatherDelay)}
                    className={cn(
                      "w-full p-4 rounded-2xl border flex items-center justify-between transition-all",
                      weatherDelay 
                        ? "bg-sky-500 border-sky-400 text-white shadow-lg shadow-sky-500/20"
                        : (isNight ? "bg-slate-800/50 border-slate-700 text-slate-400" : "bg-slate-50 border-slate-100 text-slate-500")
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {weatherDelay ? <Sun className="animate-spin-slow" size={18} /> : <Sun size={18} />}
                      <div className="text-left">
                        <div className="text-xs font-bold">기상 악화 모드</div>
                        <div className="text-[10px] opacity-70">소요 시간 15분 추가</div>
                      </div>
                    </div>
                    <div className={cn(
                      "w-10 h-5 rounded-full relative transition-colors",
                      weatherDelay ? "bg-white/30" : "bg-slate-300"
                    )}>
                      <div className={cn(
                        "absolute top-1 w-3 h-3 rounded-full transition-all",
                        weatherDelay ? "left-6 bg-white" : "left-1 bg-white"
                      )} />
                    </div>
                  </button>

                  <div className="pt-2 space-y-3">
                    <button 
                      disabled={(travelHours === 0 && !travelMinutes) || isCalculating}
                      onClick={calculateDeparture}
                      className={cn(
                        "w-full py-5 px-6 rounded-2xl font-bold text-sm transition-all shadow-lg active:scale-95",
                        (travelHours > 0 || travelMinutes)
                          ? "bg-sky-600 text-white shadow-sky-500/20" 
                          : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                      )}
                    >
                      {isCalculating ? "계산 중..." : "출발 시간 계산하기"}
                    </button>
                    {!showRouteSettings && (
                      <button 
                        onClick={openKakaoMaps}
                        className={cn(
                          "w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-[10px] uppercase tracking-widest transition-all",
                          isNight ? "text-slate-500 hover:text-slate-300" : "text-slate-400 hover:text-slate-600"
                        )}
                      >
                        카카오맵 열기 <ExternalLink size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {/* Result Section */}
              <AnimatePresence>
                {departureTime && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="p-8 rounded-[32px] bg-sky-600 text-white shadow-xl shadow-sky-500/20 space-y-6 overflow-hidden relative"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Clock size={120} />
                    </div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] opacity-60 mb-2">
                        <Clock size={14} /> 권장 출발 시간
                      </div>
                      <div className="text-7xl font-black tracking-tighter leading-none mb-4">
                        {departureTime}
                      </div>
                      
                      {countdown && (
                        <div className="pt-4 border-t border-white/20">
                          <div className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">출발까지 남은 시간</div>
                          <div className="text-4xl font-mono font-bold tracking-tight">
                            {countdown}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {activeTab === 'links' && (
            <motion.div
              key="links"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="space-y-4"
            >
              {/* Stay-out Link */}
              <section className={cn(
                "p-6 rounded-[32px] border transition-colors",
                isNight ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
              )}>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-orange-500 uppercase tracking-[0.2em]">
                    <Calendar size={14} /> 외박 신청
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">외박 신청 바로가기</h3>
                  <p className={cn("text-xs leading-relaxed", isNight ? "text-slate-400" : "text-slate-500")}>
                    통금 시간 내에 도착이 불가능할 경우, <span className="font-bold text-orange-500">23:30까지</span> 반드시 외박 신청을 완료해야 합니다.
                  </p>
                  <button 
                    onClick={() => window.open(PORTAL_URL, '_blank')}
                    className="w-full flex items-center justify-center gap-2 py-4 px-4 rounded-2xl bg-orange-500 text-white font-bold text-sm active:scale-95 transition-all shadow-lg shadow-orange-500/20"
                  >
                    외박 신청하기
                    <ChevronRight size={16} />
                  </button>
                </div>
              </section>

              {/* Taxi Chat */}
              <section className={cn(
                "p-6 rounded-[32px] border transition-colors",
                isNight ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
              )}>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-yellow-500 uppercase tracking-[0.2em]">
                    <MessageCircle size={14} /> 커뮤니티
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">한림대-춘천역 택시 팟</h3>
                  <p className={cn("text-xs leading-relaxed", isNight ? "text-slate-400" : "text-slate-500")}>
                    춘천역에서 학교까지 택시비를 아끼고 싶다면? <br />
                    카카오톡 오픈채팅방에서 함께 탈 사람을 찾아보세요!
                  </p>
                  <button 
                    onClick={() => window.open(KAKAO_CHAT_URL, '_blank')}
                    className="w-full flex items-center justify-center gap-2 py-4 px-4 rounded-2xl bg-[#FEE500] text-[#1A1A1C] font-bold text-sm active:scale-95 transition-all shadow-lg shadow-yellow-500/10"
                  >
                    오픈채팅방 입장하기
                    <ChevronRight size={16} />
                  </button>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'emergency' && (
            <motion.div
              key="emergency"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="space-y-4"
            >
              <section className={cn(
                "p-6 rounded-[32px] border transition-colors",
                isNight ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
              )}>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-red-500 uppercase tracking-[0.2em]">
                    <Phone size={14} /> 긴급 연락처
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <a 
                      href="tel:033-248-1000"
                      className={cn(
                        "flex items-center justify-between p-4 rounded-2xl border transition-all active:scale-95",
                        isNight ? "bg-slate-800/50 border-slate-700" : "bg-slate-50 border-slate-100"
                      )}
                    >
                      <div className="text-xs font-bold">한림대 통합보안상황실</div>
                      <div className="text-xs font-mono text-red-500">033-248-1000</div>
                    </a>
                    <a 
                      href="tel:033-248-3601"
                      className={cn(
                        "flex items-center justify-between p-4 rounded-2xl border transition-all active:scale-95",
                        isNight ? "bg-slate-800/50 border-slate-700" : "bg-slate-50 border-slate-100"
                      )}
                    >
                      <div className="text-xs font-bold">학생생활관 관리운영팀</div>
                      <div className="text-xs font-mono text-red-500">033-248-3601</div>
                    </a>
                  </div>
                </div>
              </section>

              <div className={cn(
                "p-6 rounded-[32px] border transition-colors",
                isNight ? "bg-slate-900/30 border-slate-800" : "bg-slate-50 border-slate-100"
              )}>
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 ml-1">빠른 팁</h4>
                <ul className="space-y-3">
                  {[
                    "막차/버스 시간을 미리 확인하세요.",
                    "환승을 위해 10분 정도 여유를 두세요.",
                    "비상시를 대비해 택시 앱을 준비해두세요."
                  ].map((tip, i) => (
                    <li key={i} className="flex items-start gap-3 text-xs font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-1.5 shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className={cn(
        "fixed bottom-0 left-0 right-0 z-50 px-6 pb-8 pt-4 border-t backdrop-blur-md flex items-center justify-around",
        isNight ? "bg-[#0F172A]/80 border-slate-800" : "bg-white/80 border-slate-100"
      )}>
        <button 
          onClick={() => setActiveTab('home')}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            activeTab === 'home' ? "text-sky-500 scale-110" : "text-slate-400"
          )}
        >
          <Home size={20} />
          <span className="text-[10px] font-bold uppercase tracking-widest">계산기</span>
        </button>
        <button 
          onClick={() => setActiveTab('links')}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            activeTab === 'links' ? "text-sky-500 scale-110" : "text-slate-400"
          )}
        >
          <LinkIcon size={20} />
          <span className="text-[10px] font-bold uppercase tracking-widest">링크</span>
        </button>
        <button 
          onClick={() => setActiveTab('emergency')}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            activeTab === 'emergency' ? "text-sky-500 scale-110" : "text-slate-400"
          )}
        >
          <Phone size={20} />
          <span className="text-[10px] font-bold uppercase tracking-widest">긴급</span>
        </button>
      </nav>

      {/* Custom Cursor Interaction */}
      <motion.div 
        className="fixed top-0 left-0 w-8 h-8 rounded-full border-2 border-sky-500 pointer-events-none z-[9999] hidden md:block"
        animate={{ 
          x: mousePos.x - 16, 
          y: mousePos.y - 16,
          scale: isCalculating ? 1.5 : 1,
          opacity: 0.5
        }}
        transition={{ type: "spring", damping: 20, stiffness: 250, mass: 0.5 }}
      />
      <motion.div 
        className="fixed top-0 left-0 w-1 h-1 bg-sky-500 rounded-full pointer-events-none z-[9999] hidden md:block"
        animate={{ 
          x: mousePos.x - 2, 
          y: mousePos.y - 2
        }}
        transition={{ type: "spring", damping: 30, stiffness: 500, mass: 0.1 }}
      />
    </div>
  );
}
