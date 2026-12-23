import { useEffect, useState } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUpRight, BadgePercent, CalendarDays, Check, ChevronDown, Clock3, House,
  MapPin, Menu, MessageCircle, Phone, Send, Share2, ShieldCheck, Star, Tag, X,
} from 'lucide-react'
import Booking from './Booking'
import { getCatalog } from './data'
import { languages } from './copy'
import { addressMapUrl, ownerPhone, ownerPhoneLabel, whatsappLink } from './contact'

const navLinks = ['#services', '#about', '#reviews', '#contacts']
const benefitIcons = [House, Tag, ShieldCheck, BadgePercent]
const languageStorageKey = 'teplookno-language'

function getLanguage() {
  try {
    return localStorage.getItem(languageStorageKey) === 'kk' ? 'kk' : 'ru'
  } catch {
    return 'ru'
  }
}

function Logo({ onClick, label }) {
  return (
    <a href="#home" className="logo" onClick={onClick} aria-label={label}>
      <img src="/favicon.svg" width="36" height="36" alt="" />
      <span>Тепло<span className="logo-accent">Окно</span></span>
    </a>
  )
}

function SectionLabel({ children }) {
  return <div className="section-label"><span aria-hidden="true" />{children}</div>
}

function ServiceCard({ service, onBook, bookLabel }) {
  return (
    <article className="service-card">
      <div className="service-image">
        <img src={'/images/' + service.image + '.webp'} alt="" loading="lazy" width="680" height="415" />
        <span className="service-icon" aria-hidden="true"><service.icon size={20} strokeWidth={1.7} /></span>
      </div>
      <div className="service-content">
        <h3>{service.title}</h3>
        <p>{service.description}</p>
        <div className="service-meta">
          <div>
            <strong>{service.price}</strong>
            {service.duration && <span className="duration"><Clock3 size={14} /> {service.duration}</span>}
          </div>
          <button className="button card-button" onClick={() => onBook(service.id)} aria-label={bookLabel + ': ' + service.title}>
            {bookLabel} <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </article>
  )
}

function App() {
  const [language, setLanguage] = useState(getLanguage)
  const [booking, setBooking] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [showCatalog, setShowCatalog] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const { site, dates, booking: bookingCopy } = languages[language]
  const { services, specialists, reviews } = getCatalog(language)

  useEffect(() => {
    document.documentElement.lang = language
    document.title = site.pageTitle
    document.querySelector('meta[name="description"]')?.setAttribute('content', site.metaDescription)
    try {
      localStorage.setItem(languageStorageKey, language)
    } catch {
      // The switch still works for this visit if storage is disabled.
    }
  }, [language, site])

  const book = (serviceId = '') => {
    setMenuOpen(false)
    setBooking({ serviceId })
  }
  const closeMenu = () => {
    setMenuOpen(false)
    setActiveSection('')
  }
  const shareUrl = encodeURIComponent(window.location.origin + '/')
  const shareText = encodeURIComponent(site.pageTitle)

  return (
    <>
      <a className="skip-link" href="#main">{site.skip}</a>
      <header className="site-header" id="home">
        <div className="shell header-inner">
          <Logo onClick={closeMenu} label={site.homeLink} />
          <nav className={menuOpen ? 'nav nav-open' : 'nav'} id="main-menu" aria-label={site.navigation}>
            {navLinks.map((href, index) => (
              <a href={href} key={href} className={activeSection === href ? 'nav-active' : undefined} onClick={() => { setMenuOpen(false); setActiveSection(href) }}>{site.navLinks[index]}</a>
            ))}
          </nav>
          <div className="header-actions">
            <a href="#contacts" className="header-location" onClick={() => setActiveSection('#contacts')}><MapPin size={17} /> {site.city}</a>
            <div className="language-switch" role="group" aria-label={site.language}>
              <button type="button" lang="ru" aria-label="Русский" aria-pressed={language === 'ru'} onClick={() => setLanguage('ru')}>РУ</button>
              <button type="button" lang="kk" aria-label="Қазақша" aria-pressed={language === 'kk'} onClick={() => setLanguage('kk')}>ҚАЗ</button>
            </div>
            <button className="button button-header" onClick={() => book()}>{site.book} <ArrowUpRight size={17} /></button>
            <button type="button" className="menu-toggle icon-button" aria-expanded={menuOpen} aria-controls="main-menu" aria-label={menuOpen ? site.closeMenu : site.openMenu} onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-main">
            <div className="hero-content">
              <SectionLabel>{site.heroLabel}</SectionLabel>
              <h1 id="hero-title">{site.heroTitle[0]}<br />{site.heroTitle[1]}<br /><em>{site.heroTitle[2]}</em></h1>
              <p>{site.heroDescription}</p>
              <div className="hero-actions">
                <button className="button button-primary" onClick={() => book()}><CalendarDays size={20} /> {site.bookOnline} <ArrowUpRight size={19} className="button-arrow" /></button>
                <a className="hero-link" href="#services" onClick={() => setActiveSection('#services')}>{site.viewServices} <ArrowDown size={17} /></a>
              </div>
            </div>
            <div className="hero-visual">
              <img src="/images/hero.webp" alt={site.heroPhoto} width="1280" height="960" fetchPriority="high" />
              <div className="photo-label"><MapPin size={17} /><span>{site.location}</span></div>
            </div>
          </div>
          <div className="benefits">
            {benefitIcons.map((Icon, index) => {
              const [title, description] = site.benefits[index]
              return (
                <div key={title} className="benefit">
                  <span className="benefit-icon" aria-hidden="true"><Icon size={23} strokeWidth={1.7} /></span>
                  <div><strong>{title}</strong><p>{description}</p></div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="services-section section" id="services" aria-labelledby="services-title">
          <div className="shell">
            <div className="section-heading">
              <div>
                <SectionLabel>{site.servicesLabel}</SectionLabel>
                <h2 id="services-title">{site.servicesTitle}</h2>
                <p>{site.servicesDescription}</p>
              </div>
              <button className="button button-outline catalog-toggle" onClick={() => setShowCatalog(!showCatalog)} aria-expanded={showCatalog} aria-controls="extra-services">
                {showCatalog ? site.collapseCatalog : site.allServices} <ChevronDown size={19} className={showCatalog ? 'catalog-arrow flipped' : 'catalog-arrow'} />
              </button>
            </div>
            <div className="service-grid">
              {services.slice(0, 3).map(service => <ServiceCard key={service.id} service={service} onBook={book} bookLabel={site.book} />)}
            </div>
            <div className="service-grid secondary-services" id="extra-services" hidden={!showCatalog}>
              {services.slice(3).map(service => <ServiceCard key={service.id} service={service} onBook={book} bookLabel={site.book} />)}
            </div>
          </div>
        </section>

        <section className="about-section section shell" id="about" aria-labelledby="about-title">
          <div className="about-grid">
            <img className="about-photo" src="/images/about.webp" alt={site.aboutPhoto} loading="lazy" width="960" height="720" />
            <div className="about-content">
              <SectionLabel>{site.aboutLabel}</SectionLabel>
              <h2 id="about-title">{site.aboutTitle}</h2>
              <p>{site.aboutDescription}</p>
              <ul className="about-list">
                {site.aboutList.map(item => <li key={item}><Check size={17} /> {item}</li>)}
              </ul>
            </div>
          </div>
          <div className="team-block">
            <h3>{site.teamTitle}</h3>
            <div className="team-grid">
              {specialists.map(member => (
                <div className="team-member" key={member.id}>
                  {member.image
                    ? <img src={'/images/' + member.image + '.webp'} alt="" loading="lazy" width="80" height="80" />
                    : <span className="team-initials" aria-hidden="true">{member.initials}</span>}
                  <div><strong>{member.name}</strong><p>{member.role}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="reviews-section section" id="reviews" aria-labelledby="reviews-title">
          <div className="shell">
            <div className="section-heading">
              <div>
                <SectionLabel>{site.reviewsLabel}</SectionLabel>
                <h2 id="reviews-title">{site.reviewsTitle}</h2>
                <p>{site.reviewsDescription}</p>
              </div>
            </div>
            <div className="reviews-grid">
              {reviews.map(review => (
                <figure key={review.name} className="review-card">
                  <div className="stars" role="img" aria-label={site.rating}>
                    {Array.from({ length: 5 }, (_, index) => <Star key={index} size={17} fill="currentColor" aria-hidden="true" />)}
                  </div>
                  <blockquote>{review.text}</blockquote>
                  <figcaption>
                    <span className={'review-avatar ' + review.color} aria-hidden="true">{review.initials}</span>
                    <div><strong>{review.name}</strong><span>{review.service}</span></div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-section section shell" id="contacts" aria-labelledby="contact-title">
          <div className="contact-panel">
            <div className="contact-intro">
              <SectionLabel>{site.contactsLabel}</SectionLabel>
              <h2 id="contact-title">{site.contactsTitle}</h2>
              <p>{site.contactsDescription}</p>
              <button className="button button-primary" onClick={() => book()}><CalendarDays size={20} /> {site.bookOnline} <ArrowUpRight size={19} className="button-arrow" /></button>
            </div>
            <div className="contact-details">
              <div className="contact-line">
                <MapPin size={21} />
                <div>
                  <strong>{site.location}</strong>
                  <a className="map-link" href={addressMapUrl} target="_blank" rel="noreferrer">{site.openMap} <ArrowUpRight size={14} /></a>
                </div>
              </div>
              <div className="contact-line"><Clock3 size={21} /><div><strong>{site.hours}</strong><span>{site.localTime}</span></div></div>
              <div className="contact-line"><Phone size={21} /><div><a href={'tel:' + ownerPhone}>{ownerPhoneLabel}</a></div></div>
              <div className="socials">
                <a className="button whatsapp" href={whatsappLink(site.whatsappMessage)} target="_blank" rel="noreferrer" title={site.whatsappLabel}><MessageCircle size={18} /> WhatsApp</a>
                <a className="social-icon" href={'https://t.me/share/url?url=' + shareUrl + '&text=' + shareText} target="_blank" rel="noreferrer" title={site.telegramLabel} aria-label={site.telegramLabel}><Send size={18} /></a>
                <a className="social-icon" href={'https://vk.com/share.php?url=' + shareUrl + '&title=' + shareText} target="_blank" rel="noreferrer" title={site.vkLabel} aria-label={site.vkLabel}><Share2 size={18} /></a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="shell footer-inner">
          <Logo onClick={closeMenu} label={site.homeLink} />
          <span>© {new Date().getFullYear()} {site.footer}</span>
          <a href="#home" onClick={closeMenu}>{site.backToTop} <ArrowRight size={16} /></a>
        </div>
      </footer>

      {booking && (
        <Booking
          initialService={booking.serviceId}
          onClose={() => setBooking(null)}
          services={services}
          specialists={specialists}
          labels={bookingCopy}
          formats={dates}
          city={site.city}
        />
      )}
    </>
  )
}

export default App
