const TIME = 1600
const SMOOTH = 'cubic-bezier(0.65, 0, 0.2, 1)'
const AT_LEFT = 0.48 // part of TIME when the circle reaches the left side of the input

// wait until the chat screen is on the page
const findInput = async () => {
  for (let i = 0; i < 300; i++) {
    const input = document.querySelector<HTMLElement>('.chat-input')
    if (input) return input
    await new Promise(requestAnimationFrame)
  }
}

// 1. terminal shrinks to a circle, at the left side of the chat input
// 2. circle moves right and the input box grows with it
// 3. circle stops exactly on the send button
// returns a function that cleans up the input
export const playIntro = async (terminal: HTMLElement, content: HTMLElement, face: HTMLElement) => {
  const input = await findInput()
  if (!input || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  const start = terminal.getBoundingClientRect()
  const box = input.getBoundingClientRect()
  const send = input.lastElementChild!.getBoundingClientRect()
  const space = box.right - send.right // space around the send button

  const place = (left: number, top: number, width: number, height: number) =>
    ({ left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, margin: '0', easing: SMOOTH })

  const options = { duration: TIME, fill: 'both' } as const
  content.animate({ opacity: [1, 0] }, { duration: 250, fill: 'both' })
  face.animate({ opacity: [0, 1] }, { duration: 400, delay: TIME - 450, fill: 'both' })

  const inputAnimation = input.animate([
    { width: `${send.width + space * 2}px`, opacity: 0, offset: 0 },
    { width: `${send.width + space * 2}px`, opacity: 0, offset: AT_LEFT - 0.1 },
    { width: `${send.width + space * 2}px`, opacity: 1, offset: AT_LEFT, easing: SMOOTH },
    { width: `${box.width}px`, opacity: 1, offset: 1 },
  ], options)

  await terminal.animate([
    place(start.left, start.top, start.width, start.height),
    { ...place(box.left + space, send.top, send.width, send.height), offset: AT_LEFT },
    place(send.left, send.top, send.width, send.height),
  ], options).finished

  return () => inputAnimation.cancel()
}
