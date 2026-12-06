import { useState } from 'react'
import { WORLD, MODE_BY_ID } from '../data/theme.js'
import {
  LIMITS, NOTICE, questionCount, flashcardStatus, createCourse, renameCourse, deleteCourse, addUnit, renameUnit, deleteUnit,
  addConcept, updateConcept, deleteConcept, saveQuestion, deleteQuestion, quickPaste, pasteCourse, FLASHCARD_PROMPT, PASTE_UNIT, exportCourse, exportFileName, importCourse,
} from '../lib/workshop.js'
import { Box, Title } from '../components/ui.jsx'
import { exportJson } from '../lib/native.js'
import * as sfx from '../lib/audio.js'

const PAGE = 30 // questions listed at a time
const EDGE = { boxShadow: '0 0 0 3px #f3ead7' }
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const conceptQuestions = (unit) => unit.concepts.reduce((n, c) => n + c.questions.length, 0)

/**
 * The Course Workshop. `workshop` is the stored courses; `changeWorkshop(next)`
 * applies an edit and returns { applied, error }. `start` opens on a course,
 * unit or concept. Everything the player typed is rendered as plain text.
 */
export default function Workshop({ workshop, changeWorkshop, go, problem = null, start = null }) {
  const [at, setAt] = useState(start || {}) // { courseId, num, conceptId }
  const [message, setMessage] = useState(null) // { text, bad }

  const course = workshop.courses.find((c) => c.id === at.courseId) || null
  const unit = course?.units.find((u) => u.num === at.num) || null
  const concept = unit?.concepts.find((c) => c.id === at.conceptId) || null

  /** Move around. `keep` holds on to the message from the edit that led here. */
  const open = (next, keep = false) => { sfx.playClick(); setAt(next); if (!keep) setMessage(null); window.scrollTo(0, 0) }
  /** Apply the result of a workshop edit. True when the change took. */
  const apply = (result, done = null) => {
    if (result.error) { setMessage({ text: result.error, bad: true }); return false }
    const { applied, error } = changeWorkshop(result.store)
    setMessage(error ? { text: error, bad: true } : done ? { text: done, bad: false } : null)
    return applied
  }
  const ctx = { workshop, apply, open, setMessage, go }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      {course && (
        <div className="flex flex-wrap gap-1">
          <button className="btn btn-sm btn-dark" onClick={() => open({})}>◂ ALL COURSES</button>
          {unit && <button className="btn btn-sm btn-dark" onClick={() => open({ courseId: course.id })}>◂ COURSE</button>}
          {concept && <button className="btn btn-sm btn-dark" onClick={() => open({ courseId: course.id, num: unit.num })}>◂ UNIT</button>}
        </div>
      )}
      {message && <div role="status" className={`nes p-3 ${message.bad ? 'nes-red' : 'nes-green'}`}><p className="term text-xl">{message.text}</p></div>}
      {!course ? <CourseList {...ctx} problem={problem} />
        : !unit ? <CourseView key={course.id} {...ctx} course={course} />
          : !concept ? <UnitView key={`${course.id}-${unit.num}`} {...ctx} course={course} unit={unit} />
            : <ConceptView key={`${course.id}-${concept.id}`} {...ctx} course={course} unit={unit} concept={concept} />}
      <p className="term text-center text-base text-white/50">{NOTICE}</p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// FORM PIECES
// ---------------------------------------------------------------------------
function Field({ label, value, onChange, limit, rows, placeholder, autoFocus = false }) {
  const props = { value, placeholder, autoFocus, maxLength: limit, onChange: (e) => onChange(e.target.value), className: 'term block w-full min-w-0 bg-ink px-2 py-1 text-xl', style: EDGE }
  return (
    <label className="block min-w-0">
      <span className="pixel mb-2 block text-[9px] text-white/60">{label}</span>
      {rows ? <textarea rows={rows} {...props} /> : <input type="text" {...props} />}
    </label>
  )
}

/** One text box and a button: new courses, units, and renames. */
function NameForm({ label, button, limit, initial = '', onSave, placeholder, disabled = false }) {
  const [text, setText] = useState(initial)
  const submit = (e) => { e.preventDefault(); if (onSave(text) && !initial) setText('') }
  return (
    <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={submit}>
      <div className="min-w-[12rem] flex-1"><Field label={label} value={text} onChange={setText} limit={limit} placeholder={placeholder} /></div>
      <button type="submit" className="btn btn-sm" disabled={disabled || !text.trim()}>{button}</button>
    </form>
  )
}

function Row({ title, detail, onOpen }) {
  return (
    <button className="nes flex min-w-0 items-center gap-3 p-3 text-left hover:brightness-125" onClick={onOpen}>
      <span className="min-w-0 flex-1">
        <span className="pixel block text-[10px] leading-snug text-gold">{title}</span>
        <span className="term block text-lg leading-tight text-white/60">{detail}</span>
      </span>
      <span className="pixel text-[10px] text-white/50">▸</span>
    </button>
  )
}

/** Copies the flashcard prompt. Where the clipboard is blocked, the text is shown to copy by hand. */
function CopyPrompt() {
  const [state, setState] = useState('idle') // idle | copied | manual
  const copy = async () => {
    try { await navigator.clipboard.writeText(FLASHCARD_PROMPT); setState('copied') } catch { setState('manual') }
  }
  return (
    <>
      <button type="button" className="btn btn-sm btn-dark" onClick={copy}>{state === 'copied' ? '✓ PROMPT COPIED' : '📋 COPY FLASHCARD PROMPT'}</button>
      {state === 'manual' && <textarea readOnly rows={3} value={FLASHCARD_PROMPT} onFocus={(e) => e.target.select()} aria-label="Flashcard prompt" className="term mt-2 block w-full min-w-0 bg-ink px-2 py-1 text-lg" style={EDGE} />}
    </>
  )
}

/** Lines listed with their numbers, as the player typed them. */
function LineProblems({ errors }) {
  if (!errors.length) return null
  return (
    <ul className="term mt-3 text-lg leading-tight text-rust">
      {errors.slice(0, 20).map((x) => <li key={x.line}>Line {x.line}: {x.message}</li>)}
      {errors.length > 20 && <li>And {errors.length - 20} more.</li>}
    </ul>
  )
}

/** Paste lines, get a course: one concept per line, so every card has its own review schedule. */
function PasteCourse({ workshop, apply, open, disabled }) {
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [errors, setErrors] = useState([])
  const make = (skipBad) => {
    const r = pasteCourse(workshop, name, text, { skipBad })
    setErrors(r.errors || [])
    if (r.error || !r.id) { if (r.error) apply(r); return }
    const left = r.errors.length ? ` Left out: ${r.errors.length} line${r.errors.length === 1 ? '' : 's'}.` : ''
    if (apply(r, `Made a course from ${plural(r.added, 'line')}.${left}`)) { open({ courseId: r.id }, true); setText(''); setName('') }
  }
  return (
    <Box>
      <Title color="#4cc9c0">PASTE A COURSE</Title>
      <p className="term mt-2 text-lg leading-tight text-white/60">One per line. “question | answer” makes a flashcard. “question | answer | wrong | wrong | wrong” makes multiple choice. Each line becomes its own concept, {PASTE_UNIT} to a unit, so each card is reviewed on its own schedule.</p>
      <form className="mt-3 grid grid-cols-1 gap-3" onSubmit={(e) => { e.preventDefault(); make(false) }}>
        <Field label="COURSE NAME (OPTIONAL)" value={name} onChange={setName} limit={LIMITS.name} placeholder="Pasted cards" />
        <Field label="LINES" value={text} onChange={setText} rows={8} placeholder="question | answer" />
        <div className="flex flex-wrap items-start gap-1">
          <button type="submit" className="btn btn-sm" disabled={disabled || !text.trim()}>＋ MAKE A COURSE</button>
          {errors.length > 0 && text.trim() && !disabled && <button type="button" className="btn btn-sm btn-gold" onClick={() => make(true)}>MAKE IT WITHOUT THE {errors.length} BAD LINE{errors.length === 1 ? '' : 'S'}</button>}
          <CopyPrompt />
        </div>
      </form>
      <LineProblems errors={errors} />
    </Box>
  )
}

function Cards({ course }) {
  const f = flashcardStatus(course)
  if (!f.needed) return null
  return (
    <p className="term mt-2 text-lg text-gold">
      🃏 Flashcards borrow their wrong answers from other cards. Add {plural(f.needed, 'more card')} with a different back and they can be played ({f.distinct} of {f.distinct + f.needed}).
    </p>
  )
}

// ---------------------------------------------------------------------------
// VIEWS
// ---------------------------------------------------------------------------
function CourseList({ workshop, apply, open, setMessage, problem }) {
  const full = workshop.courses.length >= LIMITS.courses
  const create = (name) => {
    const r = createCourse(workshop, name)
    if (!apply(r)) return false
    open({ courseId: r.id }, true)
    return true
  }
  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > LIMITS.store * 4) { setMessage({ text: 'That file is too big to be a course.', bad: true }); return }
    let text
    try { text = await file.text() } catch { setMessage({ text: 'That file could not be read.', bad: true }); return }
    const r = importCourse(workshop, text)
    apply(r, r.dropped ? `Course added. Left out because they could not be read: ${r.dropped}.` : 'Course added.')
  }
  return (
    <>
      <Box>
        <Title color="#4cc9c0">{MODE_BY_ID.workshop.icon} {MODE_BY_ID.workshop.name.toUpperCase()}</Title>
        <p className="prose-study mt-2">Make your own course: units, then concepts, then questions or flashcards. It joins {WORLD.trainingName.replace(/^The /, 'the ')}, the review boxes, the rivals and the Guest Book like any other course.</p>
        {problem && <p className="term mt-2 text-lg text-rust">{problem}</p>}
        <NameForm label="NEW COURSE" button="＋ CREATE" limit={LIMITS.name} placeholder="Name your course" onSave={create} disabled={full} />
        <div className="mt-3">
          <label className="btn btn-sm btn-dark inline-block">⬆ IMPORT A COURSE<input type="file" accept="application/json,.json" className="hidden" onChange={onFile} /></label>
        </div>
        <p className="term mt-2 text-base text-white/50">Courses are kept apart from your progress save, so export each one you want to keep or move. Moving to another device? Import the course first, then the save.</p>
      </Box>
      <PasteCourse workshop={workshop} apply={apply} open={open} disabled={full} />
      {workshop.courses.length === 0
        ? <Box><p className="term text-xl text-white/60">No courses of your own yet. The shelf is clear and waiting.</p></Box>
        : (
          <div className="grid gap-3 sm:grid-cols-2">
            {workshop.courses.map((c) => (
              <Row key={c.id} title={c.name} detail={`${plural(c.units.length, 'unit')} · ${plural(questionCount(c), 'question')}`} onOpen={() => open({ courseId: c.id })} />
            ))}
          </div>
        )}
      <p className="term text-center text-base text-white/40">{workshop.courses.length}/{LIMITS.courses} courses</p>
    </>
  )
}

function CourseView({ workshop, apply, open, go, course }) {
  const total = questionCount(course)
  const add = (title) => {
    const r = addUnit(workshop, course.id, title)
    if (!apply(r)) return false
    open({ courseId: course.id, num: r.num }, true)
    return true
  }
  const remove = () => {
    if (!window.confirm(`Delete “${course.name}” and your progress in it? Export it first if you might want it back.`)) return
    if (apply(deleteCourse(workshop, course.id), 'Course deleted.')) open({}, true)
  }
  return (
    <>
      <Box>
        <Title color="#4cc9c0">{course.name}</Title>
        <p className="term mt-1 text-lg text-white/60">{plural(course.units.length, 'unit')} · {total}/{LIMITS.questions} questions</p>
        <Cards course={course} />
        <NameForm label="COURSE NAME" button="RENAME" limit={LIMITS.name} initial={course.name} onSave={(name) => apply(renameCourse(workshop, course.id, name), 'Renamed.')} />
        <div className="mt-3 flex flex-wrap gap-1">
          <button className="btn btn-sm btn-gold" disabled={!total} onClick={() => go('camp')}>♨️ GO STUDY</button>
          <button className="btn btn-sm btn-dark" onClick={() => exportJson(exportCourse(course), exportFileName(course))}>⬇ EXPORT COURSE</button>
          <button className="btn btn-sm btn-red" onClick={remove}>DELETE COURSE</button>
        </div>
      </Box>
      {course.units.map((u) => (
        <Row key={u.num} title={`U${u.num}: ${u.title}`} detail={`${plural(u.concepts.length, 'concept')} · ${plural(conceptQuestions(u), 'question')}`} onOpen={() => open({ courseId: course.id, num: u.num })} />
      ))}
      <Box>
        <NameForm label={`NEW UNIT (${course.units.length}/${LIMITS.units})`} button="＋ ADD UNIT" limit={LIMITS.title} placeholder="Unit title" onSave={add} disabled={course.units.length >= LIMITS.units} />
      </Box>
    </>
  )
}

function UnitView({ workshop, apply, open, course, unit }) {
  const remove = () => {
    if (!window.confirm(`Delete the unit “${unit.title}”, its concepts and your progress in it?`)) return
    if (apply(deleteUnit(workshop, course.id, unit.num), 'Unit deleted.')) open({ courseId: course.id }, true)
  }
  return (
    <>
      <Box>
        <div className="pixel text-[9px] text-white/50">{course.name}</div>
        <Title className="mt-1">U{unit.num}: {unit.title}</Title>
        <NameForm label="UNIT TITLE" button="RENAME" limit={LIMITS.title} initial={unit.title} onSave={(t) => apply(renameUnit(workshop, course.id, unit.num, t), 'Renamed.')} />
        <button className="btn btn-sm btn-red mt-3" onClick={remove}>DELETE UNIT</button>
      </Box>
      {unit.concepts.map((c) => (
        <Row key={c.id} title={c.title} detail={plural(c.questions.length, 'question')} onOpen={() => open({ courseId: course.id, num: unit.num, conceptId: c.id })} />
      ))}
      <ConceptForm heading={`NEW CONCEPT (${unit.concepts.length}/${LIMITS.concepts})`} button="＋ ADD CONCEPT" disabled={unit.concepts.length >= LIMITS.concepts}
        onSave={({ title, note }) => {
          const r = addConcept(workshop, course.id, unit.num, title, note)
          if (!apply(r)) return false
          open({ courseId: course.id, num: unit.num, conceptId: r.conceptId }, true)
          return true
        }} />
    </>
  )
}

function ConceptForm({ heading, button, initial = null, onSave, disabled = false, children = null }) {
  const [title, setTitle] = useState(initial?.title || '')
  const [note, setNote] = useState(initial?.note || '')
  return (
    <Box>
      <Title className="text-[11px]">{heading}</Title>
      <form className="mt-3 grid grid-cols-1 gap-3" onSubmit={(e) => { e.preventDefault(); onSave({ title, note }) }}>
        <Field label="CONCEPT TITLE" value={title} onChange={setTitle} limit={LIMITS.title} />
        <Field label="SHORT NOTE (SHOWN IN THE FIELD GUIDE)" value={note} onChange={setNote} limit={LIMITS.note} rows={3} />
        <div className="flex flex-wrap gap-1">
          <button type="submit" className="btn btn-sm" disabled={disabled || !title.trim()}>{button}</button>
          {children}
        </div>
      </form>
    </Box>
  )
}

function ConceptView({ workshop, apply, open, setMessage, course, unit, concept }) {
  const [editing, setEditing] = useState(null) // { question | null, n }: n remounts the form for a clean start
  const [shown, setShown] = useState(PAGE)
  const n = editing?.n || 0
  const target = concept.questions.find((q) => q.id === editing?.question?.id) || null

  const remove = () => {
    if (!window.confirm(`Delete the concept “${concept.title}”, its questions and your progress on it?`)) return
    if (apply(deleteConcept(workshop, course.id, concept.id), 'Concept deleted.')) open({ courseId: course.id, num: unit.num }, true)
  }
  const removeQuestion = (id) => {
    if (!window.confirm('Delete this question?')) return
    if (apply(deleteQuestion(workshop, course.id, concept.id, id), 'Question deleted.') && id === target?.id) setEditing({ question: null, n: n + 1 })
  }
  const save = (input) => {
    if (!apply(saveQuestion(workshop, course.id, concept.id, input, target?.id), target ? 'Question updated.' : 'Question added.')) return false
    setEditing({ question: null, n: n + 1, kind: input.kind })
    return true
  }

  return (
    <>
      <ConceptForm heading="THIS CONCEPT" button="SAVE CONCEPT" initial={concept} onSave={(fields) => apply(updateConcept(workshop, course.id, concept.id, fields), 'Concept saved.')}>
        <button type="button" className="btn btn-sm btn-red" onClick={remove}>DELETE CONCEPT</button>
      </ConceptForm>

      <QuestionForm key={n} initial={target} kind={editing?.kind} onSave={save} onCancel={target ? () => setEditing({ question: null, n: n + 1 }) : null} />

      <PasteForm onPaste={(text) => {
        const r = quickPaste(workshop, course.id, concept.id, text)
        if (r.error) { setMessage({ text: r.error, bad: true }); return null }
        const summary = `Added ${plural(r.added, 'question')}.${r.errors.length ? ` Lines left to fix: ${r.errors.length} (listed under Quick paste).` : ''}`
        if (!r.added) setMessage({ text: summary, bad: true })
        else if (!apply(r, summary)) return null
        return r
      }} />

      <Box>
        <Title className="text-[11px]">QUESTIONS HERE: {concept.questions.length}</Title>
        <Cards course={course} />
        {!concept.questions.length && <p className="term mt-2 text-lg text-white/60">Nothing yet. Add one above.</p>}
        <div className="mt-3 grid grid-cols-1 gap-2">
          {concept.questions.slice(0, shown).map((q) => (
            <div key={q.id} className="min-w-0 bg-ink px-3 py-2" style={{ boxShadow: '0 0 0 2px rgba(243,234,215,.25)' }}>
              <div className="pixel text-[8px] text-white/50">{q.kind === 'card' ? 'FLASHCARD' : 'MULTIPLE CHOICE'}</div>
              <p className="prose-study mt-1 whitespace-pre-line">{q.kind === 'card' ? q.front : q.prompt}</p>
              <p className="term text-lg text-moss">✓ {q.kind === 'card' ? q.back : q.correct}</p>
              <div className="flex flex-wrap gap-1">
                <button className="btn btn-sm btn-dark" onClick={() => { sfx.playClick(); setEditing({ question: q, n: n + 1 }) }}>EDIT</button>
                <button className="btn btn-sm btn-red" onClick={() => removeQuestion(q.id)}>DELETE</button>
              </div>
            </div>
          ))}
        </div>
        {concept.questions.length > shown && <button className="btn btn-sm btn-dark mt-3" onClick={() => setShown(shown + PAGE)}>SHOW MORE ({concept.questions.length - shown})</button>}
      </Box>
    </>
  )
}

function QuestionForm({ initial, kind: lastKind, onSave, onCancel }) {
  const [kind, setKind] = useState(initial?.kind || lastKind || 'mc')
  const [d, setD] = useState(() => ({
    prompt: initial?.prompt || '', correct: initial?.correct || '', wrong: initial?.wrong || ['', '', ''], explanation: initial?.explanation || '',
    front: initial?.front || '', back: initial?.back || '',
  }))
  const set = (k) => (v) => setD((x) => ({ ...x, [k]: v }))
  const setWrong = (i) => (v) => setD((x) => ({ ...x, wrong: x.wrong.map((w, j) => (j === i ? v : w)) }))
  const submit = (e) => {
    e.preventDefault()
    onSave(kind === 'card' ? { kind, front: d.front, back: d.back } : { kind, prompt: d.prompt, correct: d.correct, wrong: d.wrong, explanation: d.explanation })
  }
  return (
    <Box tone={initial ? 'nes-gold' : ''}>
      <Title className="text-[11px]">{initial ? 'EDIT QUESTION' : 'ADD A QUESTION'}</Title>
      <div className="mt-3 flex flex-wrap gap-1">
        <button type="button" className={`btn btn-sm ${kind === 'mc' ? 'btn-blue' : 'btn-dark'}`} aria-pressed={kind === 'mc'} onClick={() => setKind('mc')}>MULTIPLE CHOICE</button>
        <button type="button" className={`btn btn-sm ${kind === 'card' ? 'btn-blue' : 'btn-dark'}`} aria-pressed={kind === 'card'} onClick={() => setKind('card')}>FLASHCARD</button>
      </div>
      <form className="mt-3 grid grid-cols-1 gap-3" onSubmit={submit}>
        {kind === 'card' ? (
          <>
            <Field label="FRONT" autoFocus={!!initial} value={d.front} onChange={set('front')} limit={LIMITS.prompt} rows={2} />
            <Field label="BACK" value={d.back} onChange={set('back')} limit={LIMITS.answer} />
          </>
        ) : (
          <>
            <Field label="QUESTION" autoFocus={!!initial} value={d.prompt} onChange={set('prompt')} limit={LIMITS.prompt} rows={2} />
            <Field label="CORRECT ANSWER" value={d.correct} onChange={set('correct')} limit={LIMITS.answer} />
            {d.wrong.map((w, i) => <Field key={i} label={`WRONG ANSWER ${i + 1}`} value={w} onChange={setWrong(i)} limit={LIMITS.answer} />)}
            <Field label="EXPLANATION (OPTIONAL)" value={d.explanation} onChange={set('explanation')} limit={LIMITS.explanation} rows={2} />
          </>
        )}
        <div className="flex flex-wrap gap-1">
          <button type="submit" className="btn btn-sm">{initial ? 'SAVE CHANGES' : '＋ ADD'}</button>
          {onCancel && <button type="button" className="btn btn-sm btn-dark" onClick={onCancel}>CANCEL</button>}
        </div>
      </form>
    </Box>
  )
}

function PasteForm({ onPaste }) {
  const [text, setText] = useState('')
  const [errors, setErrors] = useState([])
  const submit = (e) => {
    e.preventDefault()
    const r = onPaste(text)
    if (!r) return
    // keep only the lines that still need fixing, and number the messages to match
    const lines = text.split(/\r\n|\r|\n/)
    setText(r.errors.map((x) => lines[x.line - 1]).join('\n'))
    setErrors(r.errors.map((x, i) => ({ ...x, line: i + 1, was: x.line })))
  }
  return (
    <Box>
      <Title className="text-[11px]">QUICK PASTE</Title>
      <p className="term mt-2 text-lg leading-tight text-white/60">One per line. “question | answer” makes a flashcard. “question | answer | wrong | wrong | wrong” makes multiple choice.</p>
      <form className="mt-3 grid grid-cols-1 gap-3" onSubmit={submit}>
        <Field label="LINES" value={text} onChange={setText} rows={5} placeholder="question | answer" />
        <div className="flex flex-wrap items-start gap-1">
          <button type="submit" className="btn btn-sm w-fit" disabled={!text.trim()}>ADD THESE LINES</button>
          <CopyPrompt />
        </div>
      </form>
      {errors.length > 0 && (
        <ul className="term mt-3 text-lg leading-tight text-rust">
          {errors.slice(0, 20).map((x) => <li key={x.line}>Line {x.line}{x.was !== x.line ? ` (line ${x.was} of what you pasted)` : ''}: {x.message}</li>)}
          {errors.length > 20 && <li>And {errors.length - 20} more.</li>}
        </ul>
      )}
    </Box>
  )
}
