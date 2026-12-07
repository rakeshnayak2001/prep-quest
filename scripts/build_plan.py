"""Rebuild the day-by-day CAT 2027 plan in src/data/plan.json.

Run:  python3 scripts/build_plan.py

Rules (Dec 2026 revision):
- Mon/Tue/Thu/Fri: 3 h (QA 1 h, DILR 1 h, VARC 1 h)
- Wed: light day, 1.5 h (spaced revision + error-log redo + 1 RC). Protects against
  late-night client calls and burnout.
- Sat 6 h, Sun 5 h  ->  about 24.5 h a week
- Each topic gets 3-7 study days (not 9-11), so concepts finish by ~June and
  July onwards is PYQs + mocks.
- Mocks: baseline Sun 13 Dec 2026, then last Sunday of each month (Dec-Mar),
  every other Sunday + Saturday sectionals (Apr-Jul), Sun mock + Sat sectional
  (Aug-Sep), two mocks a week (Oct-Nov), taper in the final week.
- CMAT 2027 sprint (until CMAT, ~11 Feb 2027): arithmetic stays first; DILR does
  seating/ranking early; Tue/Fri DILR slot becomes bank-style reasoning; 30 min of
  General Awareness or Innovation & Entrepreneurship daily (taken from VARC);
  CMAT mocks on Sundays from mid-January; 2-day taper. Hours per day unchanged.
"""
import json, math, datetime as dt
from pathlib import Path
from urllib.parse import quote_plus

P = Path(__file__).resolve().parent.parent / 'src' / 'data' / 'plan.json'
plan = json.loads(P.read_text())

START = dt.date(2026, 12, 7)
END = dt.date(2027, 12, 31)
CAT = dt.date(2027, 11, 28)
BASELINE = dt.date(2026, 12, 13)
CMAT = dt.date(2027, 2, 11)       # NTA date as reported Nov 2026 — confirm on the admit card
CMAT_MOCKS_FROM = dt.date(2027, 1, 17)

CMAT_TOPICS = [
    {'id': 'cmat-bank-reasoning', 'topic': 'Bank-style reasoning', 'hours': 10,
     'video': {'label': 'YouTube · Bank exam reasoning', 'url': 'https://www.youtube.com/results?search_query=bank+exam+reasoning+series+coding+decoding+blood+relation+syllogism'},
     'practice': {'label': 'IndiaBix · Logical reasoning', 'url': 'https://www.indiabix.com/logical-reasoning/questions-and-answers/'}},
    {'id': 'cmat-ga', 'topic': 'General Awareness', 'hours': 15,
     'video': {'label': 'YouTube · Monthly current affairs', 'url': 'https://www.youtube.com/results?search_query=monthly+current+affairs+CMAT+MBA+exams'},
     'practice': {'label': 'GKToday · Current affairs', 'url': 'https://www.gktoday.in/current-affairs/'}},
    {'id': 'cmat-ie', 'topic': 'Innovation & Entrepreneurship', 'hours': 10,
     'video': {'label': 'YouTube · CMAT I&E', 'url': 'https://www.youtube.com/results?search_query=CMAT+innovation+and+entrepreneurship+section'},
     'practice': {'label': 'CMAT I&E questions', 'url': 'https://www.google.com/search?q=CMAT+innovation+and+entrepreneurship+questions+with+answers'}},
]

topics = plan['topics']
have = {t['id'] for t in topics}
for c in CMAT_TOPICS:
    if c['id'] not in have:
        topics.append({'id': c['id'], 'section': 'CMAT – Extra', 'topic': c['topic'], 'phase': 'P0 CMAT sprint',
                       'hours': c['hours'], 'video': c['video'], 'practice': c['practice'],
                       'pyq': {'label': 'CMAT past papers', 'url': 'https://www.google.com/search?q=CMAT+previous+year+question+paper+pdf'}})
plan['exam2'] = {'name': 'CMAT 2027', 'date': CMAT.isoformat(), 'note': 'Reported NTA date — confirm on cmat.nta.nic.in / admit card'}
# CAT-level practice link for every topic (PYQs), alongside the existing video + warm-up links
for t in topics:
    if t['section'].startswith(('QA', 'DILR', 'VARC')):
        q = quote_plus(f"CAT previous year questions {t['topic']} cracku")
        t['pyq'] = {'label': 'CAT PYQs · ' + t['topic'].split(' (')[0], 'url': 'https://www.google.com/search?q=' + q}

qa = [t for t in topics if t['section'].startswith('QA')]
dilr = [t for t in topics if t['section'].startswith('DILR')]
# seating + ranking straight after Table DI: they are also on CMAT
_early = ['Table DI', 'Linear seating arrangement', 'Circular seating arrangement', 'Order & ranking']
dilr = sorted(dilr, key=lambda t: _early.index(t['topic']) if t['topic'] in _early else 10 + dilr.index(t))
VA_TYPES_P1 = ['Para jumbles', 'Odd sentence out', 'Para summary']
VA_TYPES_P2 = ['Para jumbles', 'Odd sentence out', 'Para summary', 'Para completion']


QA_DONE = dt.date(2027, 4, 25)    # concepts finished; then mixed CAT PYQs + sectionals
LR_DONE = dt.date(2027, 4, 10)    # ~10 days later than before: CMAT takes 2 DILR slots a week till Feb


def ndays(t, f):
    return max(3, min(7, round(t['hours'] * f)))


class Queue:
    def __init__(self, items, filler, f):
        self.seq = []
        for t in items:
            n = ndays(t, f)
            self.seq += [(t['topic'], k + 1, n) for k in range(n)]
        self.i = 0
        self.filler = filler

    def next(self):
        if self.i < len(self.seq):
            name, k, n = self.seq[self.i]
            self.i += 1
            return f'{name} ({k}/{n})'
        return self.filler


def last_sunday(d):
    nxt = (d.replace(day=28) + dt.timedelta(days=4)).replace(day=1)
    x = nxt - dt.timedelta(days=1)
    while x.weekday() != 6:
        x -= dt.timedelta(days=1)
    return x


def phase(d):
    if d <= dt.date(2027, 3, 31): return 'P1'
    if d <= dt.date(2027, 7, 31): return 'P2'
    if d < CAT: return 'P3'
    if d == CAT: return 'CAT'
    return 'P4'



def build(fq, fl):
    qaQ = Queue(qa, 'Mixed CAT PYQs (QA PYQs (CAT past papers))', fq)
    lrQ = Queue(dilr, '2 CAT PYQ sets (DILR PYQs (CAT past papers))', fl)


    days = {}
    va_i = 0
    sun_i = 0
    sect_i = 0
    SECT = ['VARC sectional', 'DILR sectional', 'QA sectional']
    d = START
    while d <= END:
        wd = d.weekday()  # Mon=0
        ph = phase(d)
        va_list = VA_TYPES_P1 if ph == 'P1' else VA_TYPES_P2
        to_cat = (CAT - d).days
        out, tgt = [], 3

        if ph == 'CAT':
            out, tgt = ['★ CAT 2027 — exam day. Sleep well, eat light, reach early'], 0
        elif ph == 'P4':
            if wd >= 5:
                out, tgt = ['GDPI: WAT / essay practice (1 h)', 'GDPI: Career-switch story (why management / banking) (1 h)', 'GDPI: Current business & banking topics (1 h)'], 3
            else:
                out, tgt = ['GDPI: Current business & banking topics (1 h)', 'VARC: 1 RC to stay sharp (0.5 h)'], 1.5
        elif 0 < to_cat <= 3:
            out, tgt = ['Short day (taper): Formula sheet + error log skim (1 h)', 'VARC: 1 RC, untimed (0.5 h)'], 1.5
            if to_cat == 1:
                out, tgt = ['Short day (rest): Rest. Check admit card, centre route, ID'], 0
        elif d == CMAT:
            out, tgt = ['★ CMAT 2027 — exam day (3 h). Confirm date and shift on the admit card; take leave'], 0
        elif 0 < (CMAT - d).days <= 3:
            left = (CMAT - d).days
            if left == 1:
                out, tgt = ['Short day (rest): Download CMAT admit card, check centre route, ID. Light GA skim only'], 0.5
            else:
                out, tgt = ['Short day (CMAT taper): CMAT GA: General Awareness + Innovation & Entrepreneurship notes (1 h)',
                            'QA: Arithmetic formula sheet (0.5 h)'], 1.5
        elif d == BASELINE:
            out, tgt = ['★ BASELINE CAT MOCK (2 h) — free official mock on iimcat.ac.in or a free CL/2IIM/Cracku mock', 'Mock analysis routine (1.5 h): log score + marks lost by reason in Mocks tab', 'VARC: 2 RCs (1 h)'], 5
        elif wd == 2 and d < CMAT:
            out, tgt = ['Short day (light Wednesday): Revise: topics due in the Revision card (0.75 h)', 'Error log: redo 5 wrong questions (0.25 h)', 'CMAT GA: General Awareness — this week\'s current affairs (0.5 h)'], 1.5
        elif wd == 2 and ph in ('P1', 'P2'):
            out, tgt = ['Short day (light Wednesday): Revise: topics due in the Revision card (0.75 h)', 'Error log: redo 10 wrong questions (0.5 h)', 'VARC: 1 RC (0.25 h)'], 1.5
        elif wd < 5:
            if ph == 'P3':
                rot = {0: 'QA: QA PYQs (CAT past papers) — 1 slot, timed (1.5 h)', 1: 'DILR: DILR PYQs (CAT past papers) — 4 sets, timed (1.5 h)',
                       2: 'VARC: VARC PYQs (CAT past papers) — 4 RCs + VA (1.5 h)', 3: 'QA: QA PYQs (CAT past papers) + weak-topic repair (1.5 h)',
                       4: 'DILR: DILR PYQs (CAT past papers) — 4 sets, timed (1.5 h)'}
                out = [rot[wd], 'Error log: redo wrong questions from last mock (1 h)' if wd != 2 else 'Revise: topics due (1 h)', 'VARC: 1 RC (0.5 h)']
                tgt = 3
            elif d < CMAT:
                lr = 'DILR: Bank-style reasoning — series, coding-decoding, blood relations, syllogisms, directions (1 h)' if wd in (1, 4) else f'DILR: {lrQ.next()} (1 h)'
                ga = 'CMAT GA: General Awareness — current affairs + static GK (0.5 h)' if wd in (0, 3) else 'CMAT I&E: Innovation & Entrepreneurship (0.5 h)'
                out = [f'QA: {qaQ.next()} (1 h)', lr, 'VARC: 1 RC + grammar & vocab (0.5 h)', ga]
            else:
                va = va_list[va_i % len(va_list)]; va_i += 1
                out = [f'QA: {qaQ.next()} (1 h)', f'DILR: {lrQ.next()} (1 h)', f'VARC: 2 RCs + {va} (1 h)']
        else:  # weekend
            sat = wd == 5
            mock_day = False
            if not sat and CMAT_MOCKS_FROM <= d < CMAT:
                out, tgt = ['★ CMAT FULL MOCK (3 h) — free NTA / Testbook / Cracku CMAT mock', 'Mock analysis routine (1.5 h): log it in Mocks as "CMAT mock"', 'CMAT GA: General Awareness — revise wrong GA/I&E questions (0.5 h)'], 5
                days[d.isoformat()] = {'plan': ' | '.join(out), 'target': tgt}
                d += dt.timedelta(days=1)
                continue
            if not sat:
                if ph == 'P1' and d == last_sunday(d) and d != BASELINE: mock_day = True
                elif ph == 'P2': sun_i += 1; mock_day = sun_i % 2 == 0
                elif ph == 'P3': mock_day = True
            if sat and ph == 'P3' and d.month >= 10: mock_day = True
            if mock_day:
                out = ['★ CAT FULL MOCK (2 h)', 'Mock analysis routine (2 h): every wrong + skipped question, tag the reason', 'Error log: add mistakes, redo them (1 h)']
                tgt = 5 if not sat else 5
            elif sat and ph in ('P2', 'P3'):
                s = SECT[sect_i % 3]; sect_i += 1
                out = [f'★ {s} (40 min) + analysis (1 h)', f'QA: {qaQ.next()} (1.5 h)' if ph == 'P2' else 'QA: QA PYQs (CAT past papers) (1.5 h)',
                       f'DILR: {lrQ.next()} (1.5 h)' if ph == 'P2' else 'DILR: DILR PYQs (CAT past papers) (1.5 h)', 'VARC: 3 RCs (1.3 h)']
                tgt = 6
            else:
                va = va_list[va_i % len(va_list)]; va_i += 1
                q1, q2 = qaQ.next(), qaQ.next()
                l1, l2 = lrQ.next(), lrQ.next()
                # a weekend covers two study days; show the later day count
                qtxt = q2 if q1.split(' (')[0] == q2.split(' (')[0] else f'{q1.split(" (")[0]} + {q2}'
                ltxt = l2 if l1.split(' (')[0] == l2.split(' (')[0] else f'{l1.split(" (")[0]} + {l2}'
                if sat and d < CMAT:
                    out = [f'QA: {qtxt} (2 h)', f'DILR: {ltxt} (1.5 h)', 'DILR: Bank-style reasoning — mixed set (0.5 h)', f'VARC: 2 RCs + {va} (1 h)', 'CMAT GA: General Awareness + Innovation & Entrepreneurship weekly revision (1 h)']
                    tgt = 6
                elif not sat and d < CMAT:
                    out = [f'QA: {qtxt} (2 h)', f'DILR: {ltxt} (1.5 h)', f'VARC: 2 RCs + {va} (1 h)', 'CMAT I&E: Innovation & Entrepreneurship (0.5 h)']
                    tgt = 5
                elif sat:
                    out = [f'QA: {qtxt} (2 h)', f'DILR: {ltxt} (2 h)', f'VARC: 3 RCs + {va} (1.5 h)', 'Error log: weekly review (0.5 h)']
                    tgt = 6
                else:
                    out = [f'QA: {qtxt} (2 h)', f'DILR: {ltxt} (1.5 h)', f'VARC: 3 RCs + {va} (1.5 h)']
                    tgt = 5
        days[d.isoformat()] = {'plan': ' | '.join(out), 'target': tgt}
        d += dt.timedelta(days=1)
    return days


def ends(days):
    qa_end = next((k for k, v in days.items() if 'Mixed CAT PYQs' in v['plan']), '9999')
    lr_end = next((k for k, v in days.items() if '2 CAT PYQ sets' in v['plan']), '9999')
    return qa_end, lr_end


def fit(which, goal):
    lo, hi = 0.2, 3.0
    for _ in range(30):
        m = (lo + hi) / 2
        e = ends(build(m, m))[which]
        if e <= goal.isoformat(): lo = m
        else: hi = m
    return lo


fq, fl = fit(0, QA_DONE), fit(1, LR_DONE)
days = build(fq, fl)

plan['days'] = days
plan['phases'] = [
    {'name': 'P0 CMAT sprint', 'start': '2026-12-07', 'end': CMAT.isoformat(),
     'focus': 'Arithmetic first, seating/ranking, bank-style reasoning, 30 min GA or I&E daily',
     'milestone': 'Register for CMAT by 20 Dec (cmat.nta.nic.in). Baseline CAT mock Sun 13 Dec · CMAT mocks every Sunday from 17 Jan · CMAT ~11 Feb'},
    {'name': 'P1 Foundation', 'start': (CMAT + dt.timedelta(days=1)).isoformat(), 'end': '2027-03-31',
     'focus': 'Number system, algebra basics; rest of the DILR set types; 2 RCs a day',
     'milestone': 'Back to the CAT plan. 1 full CAT mock on the last Sunday of each month'},
    {'name': 'P2 Build', 'start': '2027-04-01', 'end': '2027-07-31',
     'focus': 'Finish algebra, geometry, modern maths, advanced DILR; switch practice to CAT PYQs',
     'milestone': 'Full mock every other Sunday + a sectional every Saturday. Buy one mock series by July'},
    {'name': 'P3 Mock phase', 'start': '2027-08-01', 'end': '2027-11-27',
     'focus': 'PYQs, mocks, deep analysis, weak-topic repair',
     'milestone': 'Register for CAT (Aug–Sep, iimcat.ac.in). Aug–Sep: 1 mock + 1 sectional a week · Oct–Nov: 2 mocks a week · taper the last 3 days'},
    {'name': 'CAT day', 'start': '2027-11-28', 'end': '2027-11-28',
     'focus': 'CAT 2027 — expected Sun 28 Nov (confirm on iimcat.ac.in)', 'milestone': 'Exam day'},
    {'name': 'P4 GDPI prep', 'start': '2027-11-29', 'end': '2027-12-31',
     'focus': 'WAT essays, interview story, current business topics', 'milestone': 'IIM / IIT calls usually come Jan–Feb'},
]
plan['schedule'] = [
    {'phase': 'All', 'day': 'Mon/Tue/Thu/Fri', 'block': 'QA · DILR · VARC', 'hours': 3, 'what': '1 h each'},
    {'phase': 'All', 'day': 'Wed', 'block': 'Light day', 'hours': 1.5, 'what': 'Spaced revision + error-log redo + 1 RC'},
    {'phase': 'All', 'day': 'Sat / Sun', 'block': 'Long sessions', 'hours': 11, 'what': '6 h Sat, 5 h Sun; mocks and sectionals land here'},
]
P.write_text(json.dumps(plan, indent=0, ensure_ascii=False))

qa_end, lr_end = ends(days)
mocks = [k for k, v in days.items() if 'FULL MOCK' in v['plan'] or 'BASELINE' in v['plan']]
weeks = {}
for k, v in days.items():
    if k < '2027-11-22':
        w = dt.date.fromisoformat(k).isocalendar()[:2]
        weeks[w] = weeks.get(w, 0) + v['target']
print('QA concepts done by', qa_end, '| DILR concepts done by', lr_end)
print('full mocks:', len(mocks), 'first:', mocks[:4])
print('typical week hours:', sorted(weeks.values())[len(weeks) // 2])
