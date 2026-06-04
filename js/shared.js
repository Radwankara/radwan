// js/shared.js — Shared Global Components
// Chatbot + Notification Bell + Active Nav Link Fixer

(function () {
    'use strict';

    var NOTIF_LOG_KEY = 'bloodBank_notifLog';
    var NOTIF_SEEN_KEY = 'bloodBank_notifSeen';
    var EMAIL_LOG_KEY = 'bloodBank_emailLog';

    // ── helpers ──────────────────────────────────────────────────────────────
    function _getData(key, def) {
        try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; }
    }
    function _setData(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
    function _getAuth() { return _getData('bloodBank_auth', null); }

    // ── Toast container ──────────────────────────────────────────────────────
    function _ensureToast() {
        if (!document.getElementById('toast-container')) {
            var tc = document.createElement('div');
            tc.id = 'toast-container';
            tc.className = 'fixed bottom-8 left-8 z-[200] flex flex-col gap-3 pointer-events-none';
            document.body.appendChild(tc);
        }
    }

    function _toast(msg, type) {
        _ensureToast();
        var c = document.getElementById('toast-container');
        if (!c) return;
        var d = document.createElement('div');
        var icon = type === 'success' ? 'fa-check-circle' : (type === 'error' ? 'fa-circle-xmark' : 'fa-circle-info');
        var col  = type === 'success' ? 'bg-emerald-600' : (type === 'error' ? 'bg-red-600' : 'bg-blue-600');
        d.className = col + ' text-white px-6 py-4 rounded-2xl shadow-xl pointer-events-auto flex items-center gap-3';
        d.style.animation = 'fadeInUp .3s ease';
        d.innerHTML = '<i class="fa-solid ' + icon + ' text-xl"></i><span class="font-bold">' + msg + '</span>';
        c.appendChild(d);
        setTimeout(function () { d.style.opacity = '0'; d.style.transition = 'opacity .5s'; setTimeout(function () { d.remove(); }, 500); }, 4000);
    }

    // ── Notification data helpers ─────────────────────────────────────────────
    function _getLog()  { return _getData(NOTIF_LOG_KEY,  []); }
    function _getSeen() { return _getData(NOTIF_SEEN_KEY, {}); }
    function _saveLog(l)  { _setData(NOTIF_LOG_KEY,  l.slice(0, 100)); }
    function _saveSeen(s) { _setData(NOTIF_SEEN_KEY, s); }

    // ── Check for new approvals / rejections ──────────────────────────────────
    function _checkNotifications(user) {
        var seen    = _getSeen();
        var log     = _getLog();
        var emails  = _getData(EMAIL_LOG_KEY, []);
        var changed = false;

        function _push(key, statusNow, msg, emailBody) {
            if ((statusNow === 'approved' || statusNow === 'rejected') && seen[key] !== statusNow) {
                log.unshift({
                    id: key + '_' + Date.now(),
                    reqKey: key,
                    type: key.split('_')[0],
                    msg: msg,
                    status: statusNow,
                    seen: false,
                    timestamp: Date.now()
                });
                emails.unshift({ to: user.email || '', subject: msg.replace(/[✅❌]/g, '').trim().substring(0, 60), body: emailBody, timestamp: Date.now() });
                seen[key] = statusNow;
                changed = true;
            } else if (!seen[key]) {
                seen[key] = statusNow;
            }
        }

        // Blood requests (donor match)
        var reqs = _getData('bloodBank_bloodRequests', []);
        reqs.forEach(function (r) {
            if (String(r.donorId) !== String(user.id) && r.donorName !== user.fullName) return;
            var k = 'req_' + r.id;
            var hosp = r.hospitalName || '';
            if (r.status === 'approved') {
                _push(k, r.status,
                    '✅ تمت الموافقة على طلب تبرعك بالدم (' + r.bloodType + ')' + (hosp ? ' — ' + hosp : ''),
                    'تهانينا! تمت الموافقة على طلب التبرع بالدم فصيلة ' + r.bloodType + '. يُرجى التواصل مع المستشفى لتحديد موعد التبرع.');
            } else {
                _push(k, r.status,
                    '❌ تم رفض طلب تبرعك بالدم (' + r.bloodType + ')' + (hosp ? ' — ' + hosp : ''),
                    'نأسف لإعلامك برفض طلب التبرع بالدم فصيلة ' + r.bloodType + '.');
            }
        });

        // Patient requests (submitted by user)
        var patients = _getData('bloodBank_patients', []);
        patients.forEach(function (p) {
            if (p.submittedBy !== user.email && p.submittedBy !== user.fullName && String(p.donorId) !== String(user.id)) return;
            var k = 'pat_' + p.id;
            if (p.status === 'approved') {
                _push(k, p.status,
                    '✅ تمت الموافقة على طلب الدم للمريض (' + p.bloodType + ')',
                    'تمت الموافقة على طلب الدم للمريض فصيلة ' + p.bloodType + '.');
            } else {
                _push(k, p.status,
                    '❌ تم رفض طلب الدم للمريض (' + p.bloodType + ')',
                    'نأسف لإعلامك برفض طلب الدم للمريض فصيلة ' + p.bloodType + '.');
            }
        });

        if (changed || Object.keys(seen).length > 0) {
            _saveLog(log);
            _saveSeen(seen);
            _setData(EMAIL_LOG_KEY, emails.slice(0, 50));
        }

        return { log: log, changed: changed };
    }

    // ── Render notification list HTML ─────────────────────────────────────────
    function _renderNotifList(log) {
        if (!log || log.length === 0) {
            return '<div class="p-8 text-center text-slate-400 text-sm"><i class="fa-solid fa-bell-slash text-4xl block mb-3 text-slate-200"></i>لا توجد إشعارات حتى الآن</div>';
        }
        return log.map(function (n) {
            var bg   = n.seen ? 'bg-white' : 'bg-amber-50';
            var icon = n.status === 'approved' ? 'fa-check-circle text-emerald-500' : 'fa-circle-xmark text-red-500';
            var date = n.timestamp ? new Date(n.timestamp).toLocaleDateString('ar-EG') : '';
            var dot  = !n.seen ? '<span class="w-2.5 h-2.5 bg-amber-500 rounded-full shrink-0 mt-1.5"></span>' : '';
            return '<div class="' + bg + ' p-4 hover:bg-slate-50 transition cursor-pointer" onclick="window._notifRead(\'' + n.id + '\')">' +
                '<div class="flex gap-3 items-start">' +
                '<i class="fa-solid ' + icon + ' text-lg mt-0.5 shrink-0"></i>' +
                '<div class="flex-1 min-w-0">' +
                '<p class="text-sm font-bold text-slate-700 leading-relaxed">' + n.msg + '</p>' +
                '<p class="text-xs text-slate-400 mt-1"><i class="fa-solid fa-envelope ml-1"></i>تم إرسال بريد إلكتروني · ' + date + '</p>' +
                '</div>' + dot +
                '</div></div>';
        }).join('<div class="border-t border-slate-100"></div>');
    }

    // ── Update badge count ────────────────────────────────────────────────────
    function _updateBadge(log) {
        var unseen = log.filter(function (n) { return !n.seen; }).length;
        var badge = document.getElementById('notifBadge');
        if (!badge) return;
        if (unseen > 0) {
            badge.textContent = unseen > 9 ? '9+' : unseen;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    // ── Public notif actions ──────────────────────────────────────────────────
    window._notifRead = function (id) {
        var log = _getLog().map(function (n) { return n.id === id ? Object.assign({}, n, { seen: true }) : n; });
        _saveLog(log);
        _updateBadge(log);
        var list = document.getElementById('notifList');
        if (list) list.innerHTML = _renderNotifList(log);
    };

    window._notifReadAll = function () {
        var log = _getLog().map(function (n) { return Object.assign({}, n, { seen: true }); });
        _saveLog(log);
        _updateBadge(log);
        var list = document.getElementById('notifList');
        if (list) list.innerHTML = _renderNotifList(log);
    };

    window._toggleNotifPanel = function () {
        var panel = document.getElementById('notifPanel');
        if (!panel) return;
        panel.classList.toggle('hidden');
        // Close chatbot if open
        var cbPanel = document.getElementById('chatbotPanel');
        if (cbPanel && !cbPanel.classList.contains('hidden')) cbPanel.classList.add('hidden');
    };

    // ── Inject Notification Bell ──────────────────────────────────────────────
    function _injectBell(user) {
        if (document.getElementById('notif-bell-widget')) return;

        var result = _checkNotifications(user);
        var log    = result.log;
        var changed = result.changed;
        var unseen = log.filter(function (n) { return !n.seen; }).length;

        var wrap = document.createElement('div');
        wrap.id = 'notif-bell-widget';
        wrap.className = 'fixed bottom-6 right-6 z-[91]';
        wrap.innerHTML =
            '<button onclick="window._toggleNotifPanel()" title="الإشعارات"' +
            ' class="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full shadow-lg flex items-center justify-center text-white text-2xl hover:scale-110 transition transform relative">' +
            '<i class="fa-solid fa-bell"></i>' +
            '<span id="notifBadge" class="' + (unseen > 0 ? '' : 'hidden') + ' absolute -top-1 -right-1 w-6 h-6 bg-red-600 text-white text-xs font-black rounded-full flex items-center justify-center">' +
            (unseen > 9 ? '9+' : unseen) + '</span></button>' +

            '<div id="notifPanel" class="hidden absolute bottom-20 right-0 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden" style="max-height:420px;">' +
            '<div class="bg-gradient-to-r from-amber-500 to-orange-500 p-4 text-white flex items-center justify-between">' +
            '<h4 class="font-bold text-base"><i class="fa-solid fa-bell ml-2"></i>الإشعارات</h4>' +
            '<button onclick="window._notifReadAll()" class="text-xs bg-white bg-opacity-20 hover:bg-opacity-30 transition px-3 py-1 rounded-full font-bold">قراءة الكل</button>' +
            '</div>' +
            '<div id="notifList" class="overflow-y-auto" style="max-height:300px;">' +
            _renderNotifList(log) +
            '</div>' +
            '<div class="p-2 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-400">📧 يُرسل بريد إلكتروني عند كل إشعار</div>' +
            '</div>';

        document.body.appendChild(wrap);

        // Show toasts for new notifications
        if (changed) {
            var newOnes = log.filter(function (n) { return !n.seen; }).slice(0, 2);
            newOnes.forEach(function (n, i) {
                setTimeout(function () {
                    _toast('🔔 ' + n.msg.substring(0, 55) + (n.msg.length > 55 ? '…' : ''), n.status === 'approved' ? 'success' : 'error');
                }, i * 2000);
            });
            setTimeout(function () {
                _toast('📧 تم إرسال إشعار على بريدك الإلكتروني', 'info');
            }, newOnes.length * 2000 + 500);
        }
    }

    // ── Chatbot Widget — ChatGPT-style ────────────────────────────────────────
    var _CB_SUGG = [
        'شروط التبرع بالدم','موانع التبرع','فوائد التبرع الصحية',
        'فصائل الدم وتوافقها','كيف أسجل كمتبرع؟','طلب دم طارئ',
        'الدم الذهبي RH Null','كمية الدم المسحوبة','كيف أبحث عن متبرع؟','تواصل معنا'
    ];
    var _cbIsTyping = false;

    function _cbNow() {
        var d = new Date();
        return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
    }

    function _cbSuggHTML(items) {
        return items.map(function(s){
            var esc = s.replace(/'/g,"\\'");
            return '<button onclick="window._sendSuggestion(\''+esc+'\')" style="background:#fff;border:1.5px solid #e2e8f0;color:#475569;font-size:11.5px;font-weight:600;padding:5px 11px;border-radius:20px;cursor:pointer;font-family:inherit;white-space:nowrap;transition:all .18s;" onmouseover="this.style.borderColor=\'#dc2626\';this.style.color=\'#dc2626\';this.style.background=\'#fff5f5\'" onmouseout="this.style.borderColor=\'#e2e8f0\';this.style.color=\'#475569\';this.style.background=\'#fff\'">'+s+'</button>';
        }).join('');
    }

    function _cbAddMsg(html, isUser) {
        var c = document.getElementById('chatbotMessages');
        if (!c) return;
        var t = _cbNow();
        var row;
        if (isUser) {
            row = '<div class="_cbMsg" style="display:flex;gap:10px;align-items:flex-end;flex-direction:row-reverse;margin-bottom:2px;">'+
                '<div style="width:32px;height:32px;background:linear-gradient(135deg,#dc2626,#991b1b);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;color:#fff;flex-shrink:0;">👤</div>'+
                '<div style="max-width:80%;"><div style="background:linear-gradient(135deg,#dc2626,#b91c1c);color:#fff;padding:11px 14px;border-radius:18px 18px 4px 18px;font-size:13.5px;line-height:1.6;word-break:break-word;">'+html+'</div>'+
                '<div style="font-size:10px;color:#94a3b8;margin-top:4px;text-align:left;">'+t+'</div></div></div>';
        } else {
            row = '<div class="_cbMsg" style="display:flex;gap:10px;align-items:flex-end;margin-bottom:2px;">'+
                '<div style="width:32px;height:32px;background:linear-gradient(135deg,#fecaca,#fee2e2);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;">🩺</div>'+
                '<div style="max-width:82%;"><div style="background:#fff;padding:11px 14px;border-radius:18px 18px 18px 4px;box-shadow:0 1px 5px rgba(0,0,0,.07);font-size:13.5px;color:#1e293b;line-height:1.65;border:1px solid #f1f5f9;word-break:break-word;">'+html+'</div>'+
                '<div style="font-size:10px;color:#94a3b8;margin-top:4px;padding-right:4px;">'+t+'</div></div></div>';
        }
        c.insertAdjacentHTML('beforeend', row);
        c.scrollTop = c.scrollHeight;
    }

    function _cbShowTyping() {
        var c = document.getElementById('chatbotMessages');
        if (!c || _cbIsTyping) return;
        _cbIsTyping = true;
        c.insertAdjacentHTML('beforeend',
            '<div id="_cbTypingRow" style="display:flex;gap:10px;align-items:flex-end;margin-bottom:2px;">'+
            '<div style="width:32px;height:32px;background:linear-gradient(135deg,#fecaca,#fee2e2);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;">🩺</div>'+
            '<div style="background:#fff;padding:12px 16px;border-radius:18px 18px 18px 4px;box-shadow:0 1px 5px rgba(0,0,0,.07);border:1px solid #f1f5f9;display:flex;gap:5px;align-items:center;">'+
            '<span style="width:7px;height:7px;background:#94a3b8;border-radius:50%;animation:_cbDot 1.4s infinite ease-in-out both;animation-delay:0s;display:inline-block;"></span>'+
            '<span style="width:7px;height:7px;background:#94a3b8;border-radius:50%;animation:_cbDot 1.4s infinite ease-in-out both;animation-delay:.18s;display:inline-block;"></span>'+
            '<span style="width:7px;height:7px;background:#94a3b8;border-radius:50%;animation:_cbDot 1.4s infinite ease-in-out both;animation-delay:.36s;display:inline-block;"></span>'+
            '</div></div>');
        c.scrollTop = c.scrollHeight;
    }

    function _cbHideTyping() {
        var el = document.getElementById('_cbTypingRow');
        if (el) el.remove();
        _cbIsTyping = false;
    }

    function _cbSetSugg(items) {
        var s = document.getElementById('cbSugg');
        if (s) s.innerHTML = _cbSuggHTML(items);
    }

    function _injectChatbot() {
        var old = document.getElementById('chatbot-widget');
        if (old) old.remove();

        if (!document.getElementById('_cbStyles')) {
            var st = document.createElement('style');
            st.id = '_cbStyles';
            st.textContent =
                '@keyframes _cbDot{0%,80%,100%{transform:scale(.6);opacity:.35}40%{transform:scale(1);opacity:1}}'+
                '@keyframes _cbSlideIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}'+
                '._cbMsg{animation:_cbSlideIn .22s ease both}'+
                '#chatbotPanel{transition:opacity .2s,transform .2s;transform-origin:bottom left;}'+
                '#chatbotPanel.hidden{opacity:0;transform:scale(.95) translateY(10px);pointer-events:none;display:flex!important;}'+
                '#chatbotPanel:not(.hidden){opacity:1;transform:none;}'+
                '#chatbotMessages::-webkit-scrollbar{width:3px}'+
                '#chatbotMessages::-webkit-scrollbar-thumb{background:#e2e8f0;border-radius:999px}';
            document.head.appendChild(st);
        }

        var initSugg = _CB_SUGG.slice(0,5);

        var wrap = document.createElement('div');
        wrap.id = 'chatbot-widget';
        wrap.style.cssText = 'position:fixed;bottom:24px;left:24px;z-index:90;';
        wrap.innerHTML =
            '<button id="cbToggleBtn" onclick="window._toggleChatbot()" title="المساعد الذكي" style="width:64px;height:64px;background:linear-gradient(135deg,#dc2626,#991b1b);border-radius:50%;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.5rem;box-shadow:0 8px 28px rgba(220,38,38,.45);transition:transform .2s,box-shadow .2s;" onmouseover="this.style.transform=\'scale(1.1)\'" onmouseout="this.style.transform=\'scale(1)\'">'+
            '<i class="fa-solid fa-robot" id="chatbotIcon"></i></button>'+

            '<div id="chatbotPanel" class="hidden" style="display:flex;flex-direction:column;position:absolute;bottom:78px;left:0;width:370px;max-height:560px;background:#fff;border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.18),0 2px 8px rgba(0,0,0,.06);border:1px solid #f1f5f9;overflow:hidden;">'+

            '<div style="background:linear-gradient(135deg,#dc2626 0%,#9b1c1c 100%);padding:14px 16px;display:flex;align-items:center;gap:11px;">'+
            '<div style="width:42px;height:42px;background:rgba(255,255,255,.18);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0;">🩺</div>'+
            '<div style="flex:1;min-width:0;">'+
            '<div style="color:#fff;font-weight:800;font-size:14.5px;">مساعد بنك الدم الذكي</div>'+
            '<div style="color:rgba(255,255,255,.75);font-size:11px;margin-top:2px;display:flex;align-items:center;gap:5px;">'+
            '<span style="width:7px;height:7px;background:#4ade80;border-radius:50%;display:inline-block;box-shadow:0 0 6px #4ade80;"></span>متواجد الآن · يرد خلال ثوانٍ</div></div>'+
            '<button onclick="window._clearChat()" title="محادثة جديدة" style="background:rgba(255,255,255,.15);border:none;cursor:pointer;color:#fff;width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0;transition:background .15s;" onmouseover="this.style.background=\'rgba(255,255,255,.28)\'" onmouseout="this.style.background=\'rgba(255,255,255,.15)\'">'+
            '<i class="fa-solid fa-rotate-right"></i></button>'+
            '<button onclick="window._toggleChatbot()" style="background:rgba(255,255,255,.15);border:none;cursor:pointer;color:#fff;width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:13px;flex-shrink:0;margin-right:2px;transition:background .15s;" onmouseover="this.style.background=\'rgba(255,255,255,.28)\'" onmouseout="this.style.background=\'rgba(255,255,255,.15)\'">'+
            '<i class="fa-solid fa-xmark"></i></button></div>'+

            '<div id="chatbotMessages" style="flex:1;overflow-y:auto;padding:14px 14px 6px;display:flex;flex-direction:column;gap:6px;background:#f8fafc;min-height:200px;max-height:340px;">'+
            '<div class="_cbMsg" style="display:flex;gap:10px;align-items:flex-end;margin-bottom:2px;">'+
            '<div style="width:32px;height:32px;background:linear-gradient(135deg,#fecaca,#fee2e2);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;">🩺</div>'+
            '<div style="max-width:84%;"><div style="background:#fff;padding:11px 14px;border-radius:18px 18px 18px 4px;box-shadow:0 1px 5px rgba(0,0,0,.07);font-size:13.5px;color:#1e293b;line-height:1.65;border:1px solid #f1f5f9;">'+
            'أهلاً وسهلاً! 👋 أنا مساعد بنك الدم الذكي.<br>يمكنني مساعدتك في كل ما يخص التبرع بالدم، فصائل الدم، الشروط والموانع، وكيفية استخدام المنصة.<br><b>كيف يمكنني مساعدتك؟</b></div>'+
            '<div style="font-size:10px;color:#94a3b8;margin-top:4px;padding-right:4px;">'+_cbNow()+'</div></div></div>'+
            '</div>'+

            '<div id="cbSugg" style="padding:8px 12px 6px;background:#f8fafc;border-top:1px solid #f1f5f9;display:flex;flex-wrap:wrap;gap:6px;">'+
            _cbSuggHTML(initSugg)+
            '</div>'+

            '<div style="padding:10px 12px;background:#fff;border-top:1px solid #f1f5f9;display:flex;align-items:center;gap:8px;">'+
            '<input type="text" id="chatbotInput" placeholder="اكتب سؤالك هنا..." dir="rtl" autocomplete="off" style="flex:1;padding:10px 13px;border-radius:12px;border:1.5px solid #e2e8f0;outline:none;font-size:13.5px;background:#f8fafc;color:#1e293b;font-family:inherit;transition:border-color .2s;" onfocus="this.style.borderColor=\'#dc2626\'" onblur="this.style.borderColor=\'#e2e8f0\'" onkeypress="if(event.key===\'Enter\')window._sendChat()">'+
            '<button onclick="window._sendChat()" style="width:42px;height:42px;background:linear-gradient(135deg,#dc2626,#9b1c1c);border:none;cursor:pointer;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;flex-shrink:0;box-shadow:0 4px 14px rgba(220,38,38,.35);transition:transform .15s,box-shadow .15s;" onmouseover="this.style.transform=\'scale(1.07)\'" onmouseout="this.style.transform=\'scale(1)\'">'+
            '<i class="fa-solid fa-paper-plane"></i></button></div>'+
            '</div>';

        document.body.appendChild(wrap);
    }

    window._toggleChatbot = function () {
        var p = document.getElementById('chatbotPanel');
        var i = document.getElementById('chatbotIcon');
        if (!p) return;
        p.classList.toggle('hidden');
        if (i) i.className = p.classList.contains('hidden') ? 'fa-solid fa-robot' : 'fa-solid fa-comment-dots';
        var np = document.getElementById('notifPanel');
        if (np && !np.classList.contains('hidden')) np.classList.add('hidden');
    };

    window._clearChat = function () {
        var c = document.getElementById('chatbotMessages');
        if (!c) return;
        c.innerHTML =
            '<div class="_cbMsg" style="display:flex;gap:10px;align-items:flex-end;margin-bottom:2px;">'+
            '<div style="width:32px;height:32px;background:linear-gradient(135deg,#fecaca,#fee2e2);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;">🩺</div>'+
            '<div style="max-width:84%;"><div style="background:#fff;padding:11px 14px;border-radius:18px 18px 18px 4px;box-shadow:0 1px 5px rgba(0,0,0,.07);font-size:13.5px;color:#1e293b;line-height:1.65;border:1px solid #f1f5f9;">'+
            'تم بدء محادثة جديدة! 🔄 كيف يمكنني مساعدتك؟</div>'+
            '<div style="font-size:10px;color:#94a3b8;margin-top:4px;padding-right:4px;">'+_cbNow()+'</div></div></div>';
        _cbSetSugg(_CB_SUGG.slice(0,5));
        _cbIsTyping = false;
    };

    window._sendSuggestion = function(txt) {
        var inp = document.getElementById('chatbotInput');
        if (inp) inp.value = txt;
        window._sendChat();
    };

    window._sendChat = function () {
        var input = document.getElementById('chatbotInput');
        var msg = input ? input.value.trim() : '';
        if (!msg || _cbIsTyping) return;
        _cbAddMsg(msg, true);
        if (input) input.value = '';
        _cbSetSugg([]);
        _cbShowTyping();
        var delay = 900 + Math.random() * 700;
        setTimeout(function () {
            _cbHideTyping();
            var reply = _cbReply(msg);
            _cbAddMsg(reply.text, false);
            _cbSetSugg(reply.sugg ? reply.sugg.map(function(i){ return _CB_SUGG[i]; }) : _CB_SUGG.slice(0,4));
        }, delay);
    };

    function _cbReply(msg) {
        var l = msg.toLowerCase().replace(/[ًٌٍَُِّْ]/g,'');

        if (l.match(/مرحب|سلام|هلا|اهلا|هاي|حياك|صباح|مساء/))
            return { text:'أهلاً وسهلاً! 😊 أنا مساعد بنك الدم الذكي، متواجد 24/7 لمساعدتك في أي استفسار عن التبرع بالدم، فصائل الدم، الشروط، أو استخدام المنصة. ما هو سؤالك؟', sugg:[0,1,2,3,4] };

        if (l.match(/شرط|شروط|متطلب|مؤهل|عمر|وزن|مناسب/))
            return { text:'<b>شروط التبرع بالدم الأساسية:</b><br>• العمر: من 18 إلى 65 سنة<br>• الوزن: 50 كجم فأكثر<br>• ضغط الدم طبيعي<br>• نسبة الهيموجلوبين لا تقل عن 12.5 جم<br>• آخر تبرع قبل 90 يوماً على الأقل<br>• لا توجد أمراض معدية نشطة<br><a href="terms.html" style="color:#dc2626;font-weight:700;">← راجع صفحة شروط التبرع للتفاصيل الكاملة</a>', sugg:[1,2,7,9] };

        if (l.match(/مانع|ممنوع|موانع|مرض|امراض|كبد|ايدز|hiv|سرطان/))
            return { text:'<b>موانع التبرع بالدم:</b><br><u>موانع دائمة:</u><br>• فيروس الكبد B أو C<br>• الإيدز (HIV)<br>• أمراض الدم الوراثية<br><u>موانع مؤقتة:</u><br>• الحمى أو العدوى النشطة<br>• الحمل والرضاعة<br>• عملية جراحية حديثة<br>• بعض الأدوية<br><a href="risks.html" style="color:#dc2626;font-weight:700;">← راجع صفحة الموانع الكاملة</a>', sugg:[0,2,7,9] };

        if (l.match(/فايدة|فوائد|فائدة|منفعة|صح|صحة|مفيد/))
            return { text:'<b>فوائد التبرع بالدم لصحتك:</b><br>• تحفيز نخاع العظم على إنتاج خلايا دم جديدة<br>• تقليل خطر أمراض القلب والشرايين<br>• تنظيم مستوى الحديد في الجسم<br>• فحص مجاني للدم وكشف بعض الأمراض مبكراً<br>• حرق نحو 650 سعرة حرارية<br>• شعور بالرضا والسعادة النفسية 😊<br><a href="benefits.html" style="color:#dc2626;font-weight:700;">← تعرف على المزيد من الفوائد</a>', sugg:[0,1,7,9] };

        if (l.match(/فصيل|فصائل|نوع الدم|دمي|دمك/))
            return { text:'<b>فصائل الدم المدعومة في منصتنا:</b><br>🔴 <b>A+</b> و <b>A-</b><br>🟠 <b>B+</b> و <b>B-</b><br>🟣 <b>AB+</b> و <b>AB-</b><br>🔵 <b>O+</b> و <b>O-</b><br>💛 <b>RH Null</b> (الدم الذهبي) — القاهرة فقط<br><br>• <b>O-</b> تتبرع لجميع الفصائل (متبرع شامل)<br>• <b>AB+</b> تستقبل من جميع الفصائل (متلقٍ شامل)<br>يمكنك البحث عن فصيلتك في <a href="search.html" style="color:#dc2626;font-weight:700;">صفحة البحث</a>', sugg:[6,4,8,9] };

        if (l.match(/rh null|ذهب|نادر|ذهبي/))
            return { text:'💛 <b>الدم الذهبي (RH Null)</b><br>فصيلة الدم الأنادر في العالم! يحملها أقل من 50 شخصاً على مستوى العالم.<br><br>• يتبرع لجميع فصائل الدم في حالات الطوارئ القصوى<br>• يستقبل فقط من نفس الفصيلة RH Null<br>• متوفرة في مستشفيات القاهرة فقط في منصتنا<br>• يمكنك رؤية متبرعي RH Null على <a href="donor-map.html" style="color:#dc2626;font-weight:700;">خريطة المتبرعين</a>', sugg:[3,4,8,9] };

        if (l.match(/مستشفى|مستشفيات|مستشفي/))
            return { text:'المستشفيات يمكنها التسجيل في منصتنا وإدارة مخزون الدم الخاص بها.<br><b>المستشفيات تستطيع:</b><br>• إدارة مخزون فصائل الدم المتاحة<br>• رفع طلبات للفصائل الناقصة<br>• البحث عن متبرعين حسب المنطقة<br>• إدارة قائمة المرضى المنتظرين<br>• طلب دم طارئ بين المستشفيات<br><a href="hospital-register.html" style="color:#dc2626;font-weight:700;">← سجّل مستشفاك الآن</a>', sugg:[5,4,8,9] };

        if (l.match(/تسجيل|سجل|حساب|عضوية|انضم|اشترك/))
            return { text:'<b>كيف تسجل في المنصة؟</b><br>👤 <b>كمتبرع:</b> اذهب لصفحة <a href="register.html" style="color:#dc2626;font-weight:700;">"سجل كمتبرع"</a> واملأ بياناتك وفصيلة دمك.<br>🏥 <b>كمستشفى:</b> اذهب لصفحة <a href="hospital-register.html" style="color:#dc2626;font-weight:700;">"تسجيل مستشفى"</a> واملأ بيانات المستشفى والترخيص — يتطلب موافقة الإدارة.<br>التسجيل سريع ومجاني تماماً! 🎉', sugg:[0,3,8,9] };

        if (l.match(/بحث|دور|لاقي|ايجاد|إيجاد/))
            return { text:'يمكنك البحث عن متبرعين بعدة طرق:<br>🔍 <a href="search.html" style="color:#dc2626;font-weight:700;">صفحة البحث</a> — ابحث حسب فصيلة الدم والمحافظة<br>🗺️ <a href="donor-map.html" style="color:#dc2626;font-weight:700;">خريطة المتبرعين</a> — تصور جغرافي لجميع المتبرعين على مستوى الجمهورية مع فلتر بالفصيلة', sugg:[3,5,6,9] };

        if (l.match(/طوار|استغاث|عاجل|فوري|ضروري|مستعجل/))
            return { text:'🚨 <b>في حالات الطوارئ:</b><br>• اتصل بالخط الساخن فوراً: <b style="color:#dc2626;">19999</b><br>• استخدم "طلب دم طارئ" من لوحة التحكم إذا كنت مسجلاً<br>• <a href="search.html" style="color:#dc2626;font-weight:700;">ابحث عن متبرعين</a> في منطقتك الآن<br>• المستشفيات يمكنها رفع طلب استغاثة مباشرة<br><br>⏱️ نحن نحاول الرد على طلبات الطوارئ في أقل من ساعة.', sugg:[8,4,9,0] };

        if (l.match(/كميه|كمية|كيس|لتر|نصف|كم ملل/))
            return { text:'في كل جلسة تبرع يُسحب حوالي <b>450 - 500 مل</b> من الدم (أقل من نصف لتر).<br>هذه الكمية آمنة تماماً وجسمك يعوّضها:<br>• البلازما: خلال 24-48 ساعة<br>• خلايا الدم الحمراء: خلال 4-6 أسابيع<br><br>💡 يمكن التبرع مرة كل 90 يوماً للبالغين الأصحاء.', sugg:[0,1,2,9] };

        if (l.match(/اكل|اكل|مياه|عصير|غذاء|وجبة|قبل وبعد/))
            return { text:'<b>نصائح التبرع بالدم:</b><br>⬆️ <b>قبل التبرع:</b><br>• اشرب الماء بكثرة (2 لتر على الأقل)<br>• تناول وجبة خفيفة صحية<br>• تجنب الدهون الثقيلة والوجبات الدسمة<br><br>⬇️ <b>بعد التبرع:</b><br>• استرح 10-15 دقيقة<br>• اشرب عصيراً أو ماءً<br>• تجنب الرياضة الشاقة ليوم كامل<br>• تناول أطعمة غنية بالحديد (لحوم، بقوليات)', sugg:[0,1,7,9] };

        if (l.match(/تواصل|اتصال|هاتف|تليفون|ايميل|بريد|رقم/))
            return { text:'<b>تواصل معنا:</b><br>📞 الخط الساخن: <b style="color:#dc2626;">19999</b><br>📧 البريد: <b>support@bloodbank.eg</b><br>📍 العنوان: القاهرة — مصر الجديدة — شارع العروبة<br>⏰ متواجدون 24/7<br><br><a href="contact.html" style="color:#dc2626;font-weight:700;">← أرسل رسالة عبر نموذج التواصل</a>', sugg:[0,5,8,2] };

        if (l.match(/موقع|عنوان|مكان|فين|اين|أين/))
            return { text:'📍 <b>مقرنا الرئيسي:</b><br>القاهرة — مصر الجديدة — شارع العروبة<br><br>🌐 نعمل إلكترونياً على مستوى جميع محافظات مصر.<br>يمكنك تقديم طلباتك وإدارة حسابك من أي مكان.', sugg:[9,0,4,8] };

        if (l.match(/مواعيد|ساعات|وقت|متى|دوام/))
            return { text:'⏰ المنصة الإلكترونية متاحة <b>24 ساعة / 7 أيام</b>.<br><br>🏥 مراكز التبرع الجسدية تعمل عادةً:<br>من <b>8 صباحاً</b> حتى <b>8 مساءً</b><br><br>🆘 خط الطوارئ <b style="color:#dc2626;">19999</b> يعمل على مدار الساعة.', sugg:[9,5,0,4] };

        if (l.match(/ادمن|مدير|ادارة|admin/))
            return { text:'🔐 لوحة الإدارة مخصصة للمشرفين فقط.<br>الأدمن يمكنه:<br>• مراجعة طلبات تسجيل المستشفيات والموافقة عليها<br>• رؤية إحصائيات شاملة للمنصة<br>• إدارة المتبرعين والطلبات<br>• تعديل شروط التبرع', sugg:[0,4,9,8] };

        if (l.match(/خريطة|map|خريطه|توزيع/))
            return { text:'🗺️ <b>خريطة المتبرعين</b> تُظهر جميع المتبرعين المسجلين على مستوى مصر بصورة جغرافية تفاعلية.<br><br>يمكنك فلترة المتبرعين حسب فصيلة الدم وعرض نقاطهم على الخريطة.<br><br><a href="donor-map.html" style="color:#dc2626;font-weight:700;">← افتح خريطة المتبرعين</a>', sugg:[3,6,8,9] };

        if (l.match(/شكر|تسلم|يسلمو|ممتاز|رائع|احسنت/))
            return { text:'العفو! 🙏 شكراً لاهتمامك وتبرعك ينقذ حياة حقيقية. هل هناك شيء آخر يمكنني مساعدتك فيه؟', sugg:[0,1,2,5] };

        if (l.match(/وداع|باي|مع السلامة|انهاء|خلاص/))
            return { text:'مع السلامة! 👋 تمنياتي لك بالصحة والعافية. لا تتردد في العودة متى احتجت مساعدة. <b>دمك = حياة ❤️</b>', sugg:[0,4,8,9] };

        return { text:'شكراً لسؤالك! 🤔 يمكنني مساعدتك في مواضيع مثل: فصائل الدم، شروط التبرع، موانع التبرع، الفوائد الصحية، كيفية التسجيل، أو طلبات الطوارئ.<br>اختر أحد الاقتراحات أدناه أو اكتب سؤالك بتفصيل أكثر.', sugg:[0,1,2,3,4] };
    }

    // ── Active nav link fixer ─────────────────────────────────────────────────
    function _fixActiveNav() {
        try {
            var page = (window.location.pathname.split('/').pop() || 'index.html');
            var items = document.querySelectorAll('a.nav-item[href]');
            items.forEach(function (a) {
                // Strip any hardcoded active inline colours
                a.classList.remove('text-red-600', 'bg-red-50', 'nav-link-active');
                if (!a.classList.contains('text-slate-600')) a.classList.add('text-slate-600');
                var href = a.getAttribute('href') || '';
                if (href === page || (page === '' && href === 'index.html')) {
                    a.classList.add('nav-link-active');
                    a.classList.remove('text-slate-600');
                }
            });
        } catch (e) {}
    }

    // ── Donation Tips Data ────────────────────────────────────────────────────
    var TIPS = [
        { icon: '💧', text: 'اشرب كمية كافية من الماء قبل التبرع بساعتين على الأقل لتجنب الدوار.' },
        { icon: '🍽️', text: 'تناول وجبة خفيفة صحية قبل التبرع وتجنب التبرع على معدة فارغة.' },
        { icon: '⏰', text: 'يمكن التبرع بالدم الكامل كل 56 يوماً للرجال وكل 84 يوماً للنساء.' },
        { icon: '😴', text: 'احرص على النوم الجيد ليلة التبرع — النوم الكافي يرفع مناعتك.' },
        { icon: '🏃', text: 'تجنب المجهود البدني الشديد يوم التبرع، والراحة بعد التبرع مهمة.' },
        { icon: '❤️', text: 'كيس دم واحد قد ينقذ 3 أرواح! تبرعك هدية حياة لا تُقدَّر بثمن.' },
        { icon: '🩺', text: 'التبرع بالدم ينشّط إنتاج خلايا الدم الجديدة ويُحسّن صحة القلب.' },
        { icon: '🧴', text: 'احرص على ترطيب جسمك وتناول أطعمة غنية بالحديد قبل التبرع.' },
        { icon: '📋', text: 'أبلغ الطاقم الطبي عن أي أدوية تتناولها قبل البدء في عملية التبرع.' },
        { icon: '🌟', text: 'فصيلة O- هي المتبرع الشامل — يمكن إعطاؤها لأي شخص في حالات الطوارئ.' },
    ];

    // ── Floating Tip Popup (shown on every page after delay) ─────────────────
    function _showTipPopup() {
        if (document.getElementById('tip-popup')) return;
        var tip = TIPS[Math.floor(Math.random() * TIPS.length)];

        var popup = document.createElement('div');
        popup.id = 'tip-popup';
        popup.setAttribute('style',
            'position:fixed;bottom:110px;left:24px;z-index:95;width:288px;' +
            'transform:translateY(140px) scale(0.9);opacity:0;' +
            'transition:transform 0.55s cubic-bezier(0.34,1.56,0.64,1),opacity 0.4s ease;');
        popup.innerHTML =
            '<div style="background:linear-gradient(135deg,#dc2626,#be123c);color:#fff;border-radius:1.25rem;padding:1rem;box-shadow:0 20px 40px rgba(220,38,38,.35);position:relative;overflow:hidden;">' +
            '<div style="position:absolute;top:0;left:0;right:0;bottom:0;background:rgba(255,255,255,.06);border-radius:inherit;pointer-events:none;"></div>' +
            '<button onclick="window._dismissTip()" style="position:absolute;top:8px;left:10px;color:rgba(255,255,255,.8);font-size:1.25rem;line-height:1;background:none;border:none;cursor:pointer;padding:0;z-index:1;" title="إغلاق">&times;</button>' +
            '<div style="display:flex;align-items:flex-start;gap:.75rem;">' +
            '<span style="font-size:2rem;flex-shrink:0;margin-top:2px;">' + tip.icon + '</span>' +
            '<div style="flex:1;">' +
            '<p style="font-size:.7rem;font-weight:700;color:rgba(255,255,255,.7);margin:0 0 4px;letter-spacing:.05em;">💡 نصيحة التبرع بالدم</p>' +
            '<p style="font-size:.83rem;font-weight:700;line-height:1.5;margin:0;">' + tip.text + '</p>' +
            '</div></div>' +
            '<div style="margin-top:.75rem;height:3px;background:rgba(255,255,255,.2);border-radius:999px;overflow:hidden;">' +
            '<div id="tipBar" style="height:100%;width:100%;background:#fff;border-radius:999px;transition:width 12s linear;"></div>' +
            '</div></div>';

        document.body.appendChild(popup);

        // Animate in
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                popup.style.transform = 'translateY(0) scale(1)';
                popup.style.opacity = '1';
                setTimeout(function () { var b = document.getElementById('tipBar'); if (b) b.style.width = '0%'; }, 80);
            });
        });

        // Auto-dismiss
        setTimeout(function () { window._dismissTip(); }, 13000);
    }

    window._dismissTip = function () {
        var p = document.getElementById('tip-popup');
        if (!p) return;
        p.style.transform = 'translateY(140px) scale(0.9)';
        p.style.opacity = '0';
        setTimeout(function () { if (p.parentNode) p.remove(); }, 500);
    };

    // Pre-fill email on login page if coming from quick-relogin icon
    function _prefillLogin() {
        var page = window.location.pathname.split('/').pop().replace('.html', '');
        if (page !== 'login' && page !== '') return; // '' = index stripped by serve
        var shouldPrefill = localStorage.getItem('_bb_prefillLogin');
        if (!shouldPrefill) return;
        localStorage.removeItem('_bb_prefillLogin');
        var email = localStorage.getItem('_bb_lastEmail') || '';
        if (!email) return;
        var emailInput = document.getElementById('loginEmail') ||
                         document.querySelector('input[type="email"]');
        if (emailInput) {
            emailInput.value = email;
            // Focus password field for immediate entry
            var pwInput = document.getElementById('loginPassword') ||
                          document.querySelector('input[type="password"]');
            if (pwInput) setTimeout(function () { pwInput.focus(); }, 100);
        }
    }

    // ── Register as donor (requires login) ───────────────────────────────────
    window._goRegisterDonor = function () {
        var auth = _getAuth();
        if (auth && auth.role === 'donor') {
            window.location.href = 'user-dashboard.html';
        } else if (auth && auth.role === 'hospital') {
            window.location.href = 'Patient_page.html';
        } else {
            // Not logged in — redirect to login first
            window.location.href = 'login.html';
        }
    };

    // ── Inject Email Quick-Login Icon in Navbar ───────────────────────────────
    function _injectEmailIcon() {
        var auth = _getAuth();
        if (auth) return; // Already logged in, no need
        var savedEmail = localStorage.getItem('_bb_lastEmail');
        if (!savedEmail) return;
        // Only show quick-login icon for donors, not hospitals/admins
        var lastAuth = localStorage.getItem('_bb_lastAuth');
        if (lastAuth) {
            try {
                var lastRole = JSON.parse(lastAuth).role;
                if (lastRole === 'hospital' || lastRole === 'admin') return;
            } catch(e) {}
        }

        // Find nav-auth div (desktop)
        var navAuth = document.querySelector('.nav-auth');
        if (!navAuth) return;
        if (document.getElementById('_bb_emailIconBtn')) return;

        var btn = document.createElement('button');
        btn.id = '_bb_emailIconBtn';
        btn.title = 'دخول سريع: ' + savedEmail;
        btn.className = 'relative group flex items-center justify-center bg-red-50 border border-red-200 text-red-600 font-bold w-9 h-9 rounded-full hover:bg-red-100 transition';
        btn.innerHTML =
            '<i class="fa-solid fa-user text-base"></i>' +
            '<span class="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>';
        btn.addEventListener('click', function () {
            var lastAuth = localStorage.getItem('_bb_lastAuth');
            if (lastAuth) {
                try {
                    var authObj = JSON.parse(lastAuth);
                    authObj.loginTime = Date.now();
                    localStorage.setItem('bloodBank_auth', JSON.stringify(authObj));
                    window.location.href = 'user-dashboard.html';
                    return;
                } catch (e) {}
            }
            window.location.href = 'user-dashboard.html';
        });

        // Insert before the login link
        navAuth.insertBefore(btn, navAuth.firstChild);
    }

    // ── Bootstrap ─────────────────────────────────────────────────────────────
    function _init() {
        _ensureToast();
        _injectChatbot();
        _fixActiveNav();
        _prefillLogin();
        _injectEmailIcon();

        var auth = _getAuth();
        if (auth && auth.user && auth.role === 'donor') {
            _injectBell(auth.user);
        }

        // Show floating tip popup after 9 seconds (on every page, once per 30min)
        var lastTip = parseInt(localStorage.getItem('_bb_lastTip') || '0');
        var now = Date.now();
        if (now - lastTip > 30 * 60 * 1000) {
            setTimeout(function () {
                localStorage.setItem('_bb_lastTip', String(Date.now()));
                _showTipPopup();
            }, 9000);
        }
    }

    // ── Hide donor-only nav items for hospital/admin users ───────────────────
    function _adjustNavForRole() {
        var auth = _getAuth();
        if (!auth || (auth.role !== 'hospital' && auth.role !== 'admin')) return;
        // Hide links pointing to search or patient pages (donor-centric)
        document.querySelectorAll('a[href="search.html"], a[href="Patient_page.html"]').forEach(function(el) {
            // Only hide in the shared nav (not in hospital-dashboard own nav buttons)
            var isNavItem = el.classList.contains('nav-item') || el.closest('#mobile-menu') || el.closest('.hidden.md\\:flex');
            if (isNavItem || el.closest('nav')) el.style.display = 'none';
        });
        // Also hide "سجل كمتبرع" button when hospital is logged in
        if (auth.role === 'hospital' || auth.role === 'admin') {
            document.querySelectorAll('a[href="#"][onclick*="_goRegisterDonor"], a[onclick*="_goRegisterDonor"]').forEach(function(el) {
                el.style.display = 'none';
            });
        }
    }

    function _init() {
        _injectEmailIcon();
        _adjustNavForRole();
        var auth = _getAuth();
        if (auth && auth.user && auth.role === 'donor') {
            _injectBell(auth.user);
        }

        // Show floating tip popup after 9 seconds (on every page, once per 30min)
        var lastTip = parseInt(localStorage.getItem('_bb_lastTip') || '0');
        var now = Date.now();
        if (now - lastTip > 30 * 60 * 1000) {
            setTimeout(function () {
                localStorage.setItem('_bb_lastTip', String(Date.now()));
                _showTipPopup();
            }, 9000);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', _init);
    } else {
        _init();
    }

})();
