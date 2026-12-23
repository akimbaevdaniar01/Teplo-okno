export const ownerPhone = '+77472309224'
export const ownerPhoneLabel = '+7 (747) 230-92-24'
export const addressMapUrl = 'https://2gis.kz/almaty/geo/70030076195544115/77.062248,43.845031'

export function whatsappLink(message) {
  const link = new URL('https://wa.me/' + ownerPhone.slice(1))
  link.searchParams.set('text', message)
  return link.href
}
