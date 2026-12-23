import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight,
  ClipboardList, Clock3, MessageCircle, UserRound, X,
} from 'lucide-react'
import { whatsappLink } from './contact'

const timeZone = 'Asia/Almaty'
const times = ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00']

const localClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const getBusinessClock = () => localClock.format(new Date()).split(' ')
const pad = (number) => String(number).padStart(2, '0')
const dateKey = (year, month, day) => year + '-' + pad(month + 1) + '-' + pad(day)
const dateForLabel = (key) => new Date(key + 'T12:00:00')

function availableTimes(date) {
  const [today, currentTime] = getBusinessClock()
  return times.map(time => ({ time, disabled: date < today || (date === today && time <= currentTime) }))
}

function Calendar({ date, onDate, time, onTime, month, onMonth, slots, labels, formats, city }) {
  const [today] = getBusinessClock()
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const firstWeekday = (new Date(year, monthIndex, 1).getDay() + 6) % 7
  const monthDays = new Date(year, monthIndex + 1, 0).getDate()
  const canMoveBack = dateKey(year, monthIndex, 1).slice(0, 7) > today.slice(0, 7)
  const moveMonth = (delta) => onMonth(new Date(year, monthIndex + delta, 1))

  return (
    <div className="calendar-layout">
      <div className="calendar">
        <div className="calendar-header">
          <button type="button" className="icon-button" onClick={() => moveMonth(-1)} disabled={!canMoveBack} aria-label={labels.previousMonth}><ChevronLeft size={19} /></button>
          <strong aria-live="polite">{formats.month(month)}</strong>
          <button type="button" className="icon-button" onClick={() => moveMonth(1)} aria-label={labels.nextMonth}><ChevronRight size={19} /></button>
        </div>
        <div className="calendar-grid">
          {labels.weekdays.map(day => <span className="weekday" key={day}>{day}</span>)}
          {Array.from({ length: firstWeekday }, (_, index) => <span key={'empty-' + index} />)}
          {Array.from({ length: monthDays }, (_, index) => {
            const day = index + 1
            const key = dateKey(year, monthIndex, day)
            return (
              <button
                type="button"
                key={key}
                disabled={key < today}
                aria-current={key === today ? 'date' : undefined}
                aria-pressed={key === date}
                aria-label={formats.fullDate(dateForLabel(key))}
                className={(key === date ? 'chosen ' : '') + (key === today ? 'today' : '')}
                onClick={() => onDate(key)}
              >{day}</button>
            )
          })}
        </div>
      </div>
      <div className="slots">
        <strong>{labels.visitTime}</strong>
        <p>{date ? formats.shortDate(dateForLabel(date)) + ' · ' + city : labels.selectDate}</p>
        {date && (
          <>
            <div className="slot-grid">
              {slots.map(slot => (
                <button type="button" key={slot.time} disabled={slot.disabled} aria-pressed={slot.time === time} onClick={() => onTime(slot.time)}>
                  {slot.time}
                </button>
              ))}
            </div>
            <p className="slots-note">{slots.every(slot => slot.disabled) ? labels.noSlots : labels.visitNote}</p>
          </>
        )}
      </div>
    </div>
  )
}

function Booking({ initialService, onClose, services, specialists, labels, formats, city }) {
  const [step, setStep] = useState(0)
  const [serviceId, setServiceId] = useState(initialService)
  const [specialistId, setSpecialistId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [month, setMonth] = useState(() => dateForLabel(getBusinessClock()[0]))
  const [details, setDetails] = useState({ name: '', phone: '', comment: '' })
  const [errors, setErrors] = useState({})
  const [slotError, setSlotError] = useState('')
  const dialogRef = useRef(null)
  const headingRef = useRef(null)
  const service = services.find(item => item.id === serviceId)
  const specialist = specialists.find(person => person.id === specialistId)
  const slots = date ? availableTimes(date) : []
  const visit = date && time ? formats.shortDate(dateForLabel(date)) + ', ' + time + ' · ' + city : ''

  useEffect(() => {
    const dialog = dialogRef.current
    const trigger = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      trigger?.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    if (dialogRef.current) dialogRef.current.scrollTop = 0
  }, [step])

  const chooseDate = (newDate) => {
    if (newDate !== date) setTime('')
    setDate(newDate)
    setSlotError('')
  }

  const chooseTime = (newTime) => {
    setTime(newTime)
    setSlotError('')
  }

  const changeDetails = (event) => {
    const { name, value } = event.target
    setDetails(current => ({ ...current, [name]: value }))
    setErrors(current => ({ ...current, [name]: '' }))
  }

  const validateSlot = () => {
    if (availableTimes(date).some(slot => slot.time === time && !slot.disabled)) return true
    setTime('')
    setSlotError(labels.slotError)
    setStep(2)
    return false
  }

  const submit = (event) => {
    event.preventDefault()
    if (step < 3) {
      if (step === 2 && (!date || !time || !validateSlot())) return
      if ((step === 0 && !serviceId) || (step === 1 && !specialistId)) return
      setStep(step + 1)
      return
    }
    const nextErrors = {}
    if (details.name.trim().length < 2) nextErrors.name = labels.nameError
    const digits = details.phone.replace(/\D/g, '')
    if (!/^\+?[\d\s().-]+$/.test(details.phone.trim()) || digits.length < 10 || digits.length > 15) {
      nextErrors.phone = labels.phoneError
    }
    setErrors(nextErrors)
    const invalidField = Object.keys(nextErrors)[0]
    if (invalidField) {
      dialogRef.current.querySelector('[name="' + invalidField + '"]')?.focus()
      return
    }
    if (!validateSlot()) return
    setStep(4)
  }

  const requestDetails = step === 4 ? [
    [labels.name, details.name.trim()],
    [labels.phone, details.phone.trim()],
    [labels.steps[0], service.title],
    [labels.steps[1], specialist.name],
    [labels.requestedTime, visit],
  ] : []
  if (step === 4 && details.comment.trim()) requestDetails.push([labels.comment, details.comment.trim()])

  const ready = [Boolean(serviceId), Boolean(specialistId), Boolean(date && time), true][step]
  const goHome = () => {
    onClose()
    window.location.hash = 'home'
    window.scrollTo({ top: 0 })
  }

  return (
    <dialog
      className="booking-dialog"
      ref={dialogRef}
      aria-labelledby="booking-title"
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className="booking-inner">
        <button type="button" className="icon-button booking-close" aria-label={labels.close} onClick={onClose}><X size={22} /></button>
        <div className="booking-kicker"><CalendarDays size={16} /> {labels.label}</div>
        <ol className="booking-steps" aria-label={labels.progressLabel}>
          {labels.steps.map((name, index) => (
            <li key={name} className={index <= step ? 'step-reached' : ''} aria-current={index === step ? 'step' : undefined}>
              <span className="step-number">{index < step ? <Check size={14} /> : index + 1}</span><span className="step-label">{name}</span>
            </li>
          ))}
        </ol>
        {step === 4 ? (
          <div className="success-content">
            <span className="success-icon"><ClipboardList size={35} strokeWidth={1.7} /></span>
            <h2 id="booking-title" tabIndex={-1} ref={headingRef}>{labels.requestTitle}</h2>
            <p role="status">{labels.requestNote}</p>
            <dl className="success-details">
              {requestDetails.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <div className="request-actions">
              <a
                className="button button-primary"
                href={whatsappLink([labels.requestIntro, ...requestDetails.map(([label, value]) => label + ': ' + value)].join('\n'))}
                target="_blank"
                rel="noreferrer"
              ><MessageCircle size={20} /> {labels.sendRequest}</a>
              <button type="button" className="button button-outline" onClick={() => setStep(3)}><ArrowLeft size={17} /> {labels.editDetails}</button>
            </div>
            <button type="button" className="request-home" onClick={goHome}>{labels.returnHome} <ArrowRight size={15} /></button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id="booking-title" tabIndex={-1} ref={headingRef}>{labels.titles[step]}</h2>
            <div className="step-content" key={step}>
              {step === 0 && (
                <div className="booking-options">
                  {services.map(option => (
                    <button type="button" className="booking-option" key={option.id} aria-pressed={serviceId === option.id} onClick={() => setServiceId(option.id)}>
                      <span className="option-icon"><option.icon size={20} /></span>
                      <span className="option-text"><strong>{option.title}</strong><span>{option.price}{option.duration && ' · ' + option.duration}</span></span>
                      <span className="option-check" aria-hidden="true">{serviceId === option.id && <Check size={14} />}</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 1 && (
                <div className="booking-options specialist-options">
                  {specialists.map(person => (
                    <button type="button" className="booking-option" key={person.id} aria-pressed={specialistId === person.id} onClick={() => setSpecialistId(person.id)}>
                      {person.image
                        ? <img className="option-portrait" src={'/images/' + person.image + '.webp'} alt="" />
                        : <span className="option-portrait portrait-initials" aria-hidden="true">{person.initials}</span>}
                      <span className="option-text"><strong>{person.name}</strong><span>{person.role}</span></span>
                      <span className="option-check" aria-hidden="true">{specialistId === person.id && <Check size={14} />}</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 2 && (
                <>
                  <Calendar date={date} onDate={chooseDate} time={time} onTime={chooseTime} month={month} onMonth={setMonth} slots={slots} labels={labels} formats={formats} city={city} />
                  {slotError && <p className="field-error" role="alert">{slotError}</p>}
                </>
              )}
              {step === 3 && (
                <>
                  <div className="appointment-summary">
                    <span><Check size={17} /> {service.title}</span>
                    <span><UserRound size={17} /> {specialist.name}</span>
                    <span><Clock3 size={17} /> {visit}</span>
                  </div>
                  <div className="form-fields">
                    <label>
                      {labels.name} <span aria-hidden="true">*</span>
                      <input name="name" autoComplete="given-name" placeholder={labels.namePlaceholder} required maxLength={80} value={details.name} onChange={changeDetails} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />
                      {errors.name && <span className="field-error" id="name-error" role="alert">{errors.name}</span>}
                    </label>
                    <label>
                      {labels.phone} <span aria-hidden="true">*</span>
                      <input name="phone" type="tel" autoComplete="tel" placeholder="+7 (___) ___-__-__" required maxLength={28} value={details.phone} onChange={changeDetails} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'phone-error' : undefined} />
                      {errors.phone && <span className="field-error" id="phone-error" role="alert">{errors.phone}</span>}
                    </label>
                    <label>
                      {labels.comment} <small>{labels.optional}</small>
                      <textarea name="comment" placeholder={labels.commentPlaceholder} rows={2} maxLength={500} value={details.comment} onChange={changeDetails} />
                    </label>
                  </div>
                  <p className="form-note">{labels.formNote}</p>
                </>
              )}
            </div>
            <div className="booking-actions">
              {step > 0 && <button type="button" className="button button-outline" onClick={() => setStep(step - 1)}><ArrowLeft size={18} /> {labels.back}</button>}
              <button type="submit" className="button button-primary booking-next" disabled={!ready}>
                {step === 3 ? labels.review : labels.next} {step === 3 ? <Check size={19} /> : <ArrowRight size={19} />}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  )
}

export default Booking
