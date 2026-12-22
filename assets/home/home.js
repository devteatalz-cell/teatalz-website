const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let H = false;
const RULES = [
 ['Charge by the minute', 'One price for one answer. No clock, and nothing renews on its own.', 'Har minute ka paisa lo', 'Ek jawab, ek daam. Koi ghadi nahi, aur kuch apne aap renew nahi hota.'],
 ['Scare people into paying', 'No fear and no ads. Ru never sells a gemstone or a bracelet.', 'Dara kar becho', 'Na dar, na ads. Ru kabhi ratna ya bracelet nahi bechti.'],
 ['Pass the AI off as a person', 'Ru says she is an AI. No guru name, no made-up past.', 'AI ko insaan batao', 'Ru khud kehti hai ki wo AI hai. Na guru ka naam, na jhoothi kahani.'],
 ['Guess, and sound sure', 'If the software does not know something, it says so and leaves that part out.', 'Andaaza lagao, par pakka bolo', 'Jo pata nahi, wo saaf bata dete hain aur us hisse ko chhod dete hain.'],
 ['Keep the chat going, whatever happens', 'Every message is checked for signs of distress. If someone is in trouble, Ru puts the cards down and listens, and when it is serious she gives the Tele-MANAS number, 14416. If that check cannot run, she treats the message as serious.', 'Kuch bhi ho, chat chalne do', 'Har message mein pareshani ke sanket dekhe jaate hain. Koi takleef mein ho to Ru cards rakh kar pehle sunti hai, aur baat gambhir ho to Tele-MANAS ka number deti hai: 14416. Jaanch na chale to wo message ko gambhir hi maanti hai.'],
 ['Hook people while they are young', 'Honest age ratings. Nothing here is made to pull in a child.', 'Bachchon ko aadat laga do', 'Umar ki sachchi rating. Yahan kuch bhi bachchon ko kheenchne ke liye nahi bana.'],
 ['Hold on to people’s data', 'See it, export it, and delete your account from inside the product. No email, no waiting.', 'Logon ka data rakh lo', 'Apna data dekhiye, download kijiye, account khud delete kijiye. Na email, na intezaar.']];
const CARDS = [
 ['17-the-star', 'The Star', 'Hope is coming back slowly. Let it. One small good habit this week is enough.', 'Ummeed dheere dheere laut rahi hai. Aane dijiye. Is hafte ek chhoti achhi aadat kaafi hai.'],
 ['08-strength', 'Strength', 'You do not have to be loud to be strong. Say it softly, and stay with it.', 'Strong hone ke liye zor se bolna zaroori nahi. Pyaar se kahiye, aur apni baat par rahiye.'],
 ['19-the-sun', 'The Sun', 'Share the good news. People want to be happy with you.', 'Achhi khabar sabko bataiye. Log aapke saath khush hona chahte hain.'],
 ['09-the-hermit', 'The Hermit', 'Keep one quiet evening for yourself. The answer is easier to hear alone.', 'Ek shaam apne liye rakhiye. Akele mein jawab saaf sunai deta hai.'],
 ['14-temperance', 'Temperance', 'Not everything, not nothing. A little of both will work here.', 'Na sab kuch, na kuch bhi nahi. Yahan dono thoda thoda chalega.']];
const QS = ['Should I leave this job?', 'Kya main galat hoon?', 'Did I say too much?', 'Maa ko kaise bataun?', 'Am I too late to start?', 'Shaadi ke liye haan kar doon?', 'Why can’t I sleep?', 'Kya sab theek ho jaayega?'];

// rules
RULES.forEach(r => { const li = document.createElement('li'); li.innerHTML = '<p class="easy"><span></span></p><p class="ours"></p>'; $('rl6').append(li); });
const rules = () => [...$('rl6').children].forEach((li, i) => { li.querySelector('span').textContent = RULES[i][H ? 2 : 0]; li.lastChild.textContent = RULES[i][H ? 3 : 1]; });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('no'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -28% 0px' });
[...$('rl6').children].forEach(li => io.observe(li));

// cards: shuffled once, the visitor picks
let near = 0, deck, pick = null; const shuffle = () => { deck = CARDS.map(c => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]); pick = null; };
const got = () => { const c = pick === null ? null : deck[pick]; $('got').innerHTML = c ? `<p><b>${c[1]}</b> ${c[H ? 3 : 2]}</p><button class="lk" id="ag">${H ? 'Phir se shuffle' : 'Shuffle again'}</button>` : ''; if (c) $('ag').onclick = () => { shuffle(); fan(); $('fan').firstChild.focus(); }; };
function fan() { $('fan').innerHTML = deck.map((c, i) => `<button style="--i:${i - 2}" aria-label="Card ${i + 1}"><span class="cd"><i class="bk"></i><img ${near ? '' : 'data-'}src="assets/home/${c[0]}.jpg" alt=""></span></button>`).join(''); got(); }
$('fan').onclick = e => { const b = e.target.closest('button'); if (!b || pick !== null) return; pick = [...$('fan').children].indexOf(b); const im = b.querySelector('img'); if (!im.src) im.src = im.dataset.src; b.classList.add('up'); $('fan').classList.add('done'); b.setAttribute('aria-label', deck[pick][1]); got(); };
shuffle(); fan();
// the card pictures wait until the visitor is near them
new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { near = 1; o.disconnect(); document.querySelectorAll('#fan img').forEach(i => i.src = i.dataset.src); } }, { rootMargin: '500px' }).observe($('fan'));

// meter: Rs 20 a minute, hypothetical
let t0 = performance.now(), offAt = 0, stopV = 0; const rs = $('rs');
const rate = t => (t - t0) / 60000 * 20;
setInterval(() => { if (!offAt) rs.textContent = '₹' + rate(performance.now()).toFixed(2); }, 200);
$('off').onclick = () => { offAt = performance.now(); stopV = rate(offAt); $('off').disabled = true; rs.classList.add('dry'); $('rl').dataset.on = 1; const d = calm ? 1 : 1300; const f = t => { const k = Math.min(1, (t - offAt) / d); rs.textContent = '₹' + (stopV * (1 - k) ** 2).toFixed(k < 1 ? 2 : 0); if (k < 1) requestAnimationFrame(f); else { $('mo').hidden = false; $('off').hidden = true; $('rl').hidden = true; } }; requestAnimationFrame(f); };

// questions rising in the tea
let q = 0; const ask = $('ask'); const next = () => { ask.classList.remove('on'); setTimeout(() => { ask.textContent = QS[q++ % QS.length]; ask.classList.add('on'); if (window.ripple && q > 1) { const b = ask.getBoundingClientRect(), h = $('top').getBoundingClientRect(); if (h.bottom > 0) ripple(b.left + b.width / 2 - h.left, b.top + b.height / 2 - h.top); } }, 900); };
ask.textContent = QS[q++]; ask.classList.add('on'); if (!calm) setInterval(next, 5200);

// the clock runs from 1:07 to 6:12 as you scroll
const ck = () => { const s = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), m = Math.round(67 + s * 305); $('ck').textContent = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' AM'; const y = $('dawn').getBoundingClientRect(); document.body.classList.toggle('day', y.bottom < 60); };
addEventListener('scroll', ck, { passive: true }); ck();

// language
const T = [...document.querySelectorAll('[data-h]')]; T.forEach(e => e.dataset.e = e.innerHTML);
const say = l => { H = l === 'h'; try { localStorage.setItem('tz-lang', l); } catch {} document.documentElement.lang = H ? 'hi-Latn' : 'en'; document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l)); T.forEach(x => x.innerHTML = H ? x.dataset.h : x.dataset.e); rules(); got(); };
document.querySelector('.lang').onclick = e => { if (e.target.dataset.l) say(e.target.dataset.l); };
rules(); let was = ''; try { was = localStorage.getItem('tz-lang'); } catch {} if (was === 'h') say('h');

// menu on a phone
const hd = document.querySelector('header'), mb = hd.querySelector('.mb'), menu = o => { hd.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); };
mb.onclick = () => menu(!hd.classList.contains('open')); hd.querySelector('nav').onclick = () => menu(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && hd.classList.contains('open')) { menu(false); mb.focus(); } }); document.addEventListener('click', e => { if (!hd.contains(e.target)) menu(false); });
