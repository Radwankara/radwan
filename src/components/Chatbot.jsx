import React, { useState, useRef, useEffect } from 'react'

const RESPONSES = [
  { keywords: ['مرحبا', 'أهلا', 'اهلا', 'سلام', 'هاي', 'هلو'], answer: 'أهلاً وسهلاً! 😊 أنا مساعد بنك الدم المصري. كيف يمكنني مساعدتك اليوم؟' },
  { keywords: ['كيفية', 'كيف', 'تبرع', 'أتبرع', 'اتبرع'], answer: 'للتبرع بالدم: ①  سجل كمتبرع من صفحة التسجيل ②  اختر مستشفى قريباً منك ③  انتظر موافقة المستشفى على طلبك. العملية بسيطة وتستغرق ٣٠ دقيقة فقط.' },
  { keywords: ['شروط', 'يجوز', 'يصح', 'اشتراط'], answer: 'شروط التبرع الأساسية: العمر ١٨-٦٠ سنة، الوزن ٥٠ كجم فأكثر، الصحة الجيدة، عدم تناول أدوية معينة، وعدم التبرع قبل مرور ٩٠ يوماً من آخر تبرع.' },
  { keywords: ['موانع', 'ممنوع', 'لا يجوز', 'حالات', 'منع'], answer: 'موانع التبرع تشمل: الحمل، الرضاعة، الأمراض المزمنة، بعض الأدوية، والأمراض المعدية. تحقق من صفحة موانع التبرع لمعرفة كل التفاصيل.' },
  { keywords: ['فوائد', 'فايدة', 'فائدة', 'نفع', 'تأثير'], answer: 'التبرع بالدم له فوائد جمة: ① ينقذ حياة ③ أشخاص بكل تبرع ②  يحسن صحة القلب ③  يحفز إنتاج خلايا دم جديدة ④  يقلل خطر الإصابة ببعض الأمراض.' },
  { keywords: ['فصيل', 'فصيلة', 'دم ذهبي', 'rh null', 'نادر'], answer: 'أنواع الدم: A+، A-، B+، B-، AB+، AB-، O+، O- والأنادر على الإطلاق هو RH Null المعروف بـ"الدم الذهبي" — يقبله الجميع ويوجد فقط في مستشفيات القاهرة.' },
  { keywords: ['مستشفى', 'اقرب', 'أقرب', 'مكان'], answer: 'لديك ٦ مستشفيات معتمدة: القصر العيني، المعهد القومي للقلب، الإسكندرية العام، المنصورة الجامعي، أسيوط الجامعي، وطنطا الجامعي. استخدم صفحة البحث لمعرفة المخزون.' },
  { keywords: ['مريض', 'طلب دم', 'احتاج', 'أحتاج', 'استغاثة'], answer: 'لطلب الدم كمريض: ① اذهب لصفحة "طلب دم كمريض" ② أدخل بياناتك وبيانات المريض ③  اختر المستشفى المناسب ④  ستتلقى رداً خلال ساعات.' },
  { keywords: ['سجل', 'تسجيل', 'انضم', 'جديد', 'حساب'], answer: 'للتسجيل كمتبرع: ① اضغط "سجل الآن" ② أدخل بياناتك الشخصية ③  أدخل فصيلة دمك ④  اختر مستشفى ⑤ انتظر موافقة الأدمن على طلبك.' },
  { keywords: ['كم', 'وقت', 'مدة', 'متى'], answer: 'التبرع يستغرق ٣٠ دقيقة فقط. يجب الانتظار ٩٠ يوماً بين كل تبرعين متتاليين. المراجعة تستغرق ١-٢ يوم عمل.' },
  { keywords: ['امان', 'أمان', 'آمن', 'خطر', 'خطورة'], answer: 'التبرع آمن تماماً! تُستخدم إبر معقمة جديدة مع كل متبرع، ويتم الفحص الطبي قبل التبرع. الكمية المسحوبة (٤٥٠ مل) يعوضها الجسم خلال ٢٤-٤٨ ساعة.' },
  { keywords: ['نسى', 'نسيت', 'باسورد', 'كلمة مرور', 'پاسورد'], answer: 'إذا نسيت كلمة المرور، يمكنك التواصل مع الدعم الفني من صفحة "تواصل معنا" وسيساعدونك في استعادة حسابك.' },
  { keywords: ['شكرا', 'شكراً', 'ممتاز', 'احسنت', 'أحسنت'], answer: 'شكراً لك! 🙏 دمك يمكن أن ينقذ ٣ أرواح. إذا كان لديك أي سؤال آخر، أنا هنا دائماً!' },
]

function getAnswer(text) {
  const lower = text.toLowerCase().trim()
  for (const r of RESPONSES) {
    if (r.keywords.some(k => lower.includes(k))) return r.answer
  }
  return 'عذراً، لم أفهم سؤالك جيداً. هل يمكنك إعادة الصياغة؟ يمكنك السؤال عن: شروط التبرع، فوائد التبرع، كيفية التسجيل، أو طلب الدم كمريض.'
}

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { id: 1, from: 'bot', text: 'أهلاً وسهلاً! 👋 أنا مساعد بنك الدم المصري. كيف يمكنني مساعدتك؟' }
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  function send(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    const userMsg = { id: Date.now(), from: 'user', text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      const answer = getAnswer(text)
      setMessages(prev => [...prev, { id: Date.now() + 1, from: 'bot', text: answer }])
      setTyping(false)
    }, 1000 + Math.random() * 500)
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(v => !v)}
        className="fixed bottom-6 right-6 z-[9998] w-14 h-14 bg-gradient-to-br from-red-500 to-red-700 text-white rounded-2xl shadow-2xl flex items-center justify-center hover:scale-110 transition-transform group"
        title="مساعد بنك الدم"
      >
        <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-comments'} text-xl`}></i>
        {!open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white animate-ping"></span>
        )}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-[9997] w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate__animated animate__fadeInUp animate__faster" style={{ maxHeight: '70vh' }}>
          {/* Header */}
          <div className="bg-gradient-to-l from-red-600 to-red-800 px-4 py-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <i className="fa-solid fa-robot text-white text-lg"></i>
            </div>
            <div className="flex-1">
              <p className="text-white font-black text-sm">مساعد بنك الدم</p>
              <p className="text-red-200 text-[11px]">متاح دائماً لمساعدتك</p>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
              <span className="text-emerald-300 text-[11px] font-bold">متصل</span>
            </div>
          </div>

          {/* Suggested Questions */}
          <div className="px-3 py-2 border-b border-slate-100 flex gap-1.5 overflow-x-auto">
            {['كيف أتبرع؟', 'شروط التبرع', 'فوائد التبرع', 'طلب دم كمريض'].map(q => (
              <button
                key={q}
                onClick={() => { setInput(q); setTimeout(() => document.getElementById('chatInput')?.focus(), 50) }}
                className="shrink-0 px-2.5 py-1 bg-red-50 text-red-700 text-[11px] font-bold rounded-full border border-red-200 hover:bg-red-100 transition"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0">
            {messages.map(m => (
              <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-start' : 'justify-end'}`}>
                {m.from === 'bot' && (
                  <div className="flex items-start gap-2 max-w-[85%]">
                    <div className="w-7 h-7 rounded-xl bg-red-100 flex items-center justify-center shrink-0 mt-1">
                      <i className="fa-solid fa-robot text-red-600 text-xs"></i>
                    </div>
                    <div className="bg-red-50 border border-red-100 rounded-2xl rounded-tr-sm px-3 py-2">
                      <p className="text-xs text-slate-700 font-medium leading-relaxed">{m.text}</p>
                    </div>
                  </div>
                )}
                {m.from === 'user' && (
                  <div className="max-w-[85%]">
                    <div className="bg-red-600 rounded-2xl rounded-tl-sm px-3 py-2">
                      <p className="text-xs text-white font-medium leading-relaxed">{m.text}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {typing && (
              <div className="flex justify-end">
                <div className="flex items-start gap-2">
                  <div className="w-7 h-7 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-robot text-red-600 text-xs"></i>
                  </div>
                  <div className="bg-red-50 border border-red-100 rounded-2xl rounded-tr-sm px-4 py-3 flex gap-1">
                    <span className="typing-dot w-2 h-2 bg-red-400 rounded-full"></span>
                    <span className="typing-dot w-2 h-2 bg-red-400 rounded-full" style={{ animationDelay: '-0.16s' }}></span>
                    <span className="typing-dot w-2 h-2 bg-red-400 rounded-full" style={{ animationDelay: '0s' }}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef}></div>
          </div>

          {/* Input */}
          <form onSubmit={send} className="px-3 py-3 border-t border-slate-100 flex gap-2">
            <input
              id="chatInput"
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="اكتب رسالتك..."
              className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-red-400 text-right font-medium"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="w-10 h-10 bg-red-600 text-white rounded-xl flex items-center justify-center hover:bg-red-700 transition disabled:opacity-40"
            >
              <i className="fa-solid fa-paper-plane text-sm rotate-180"></i>
            </button>
          </form>
        </div>
      )}
    </>
  )
}
